// Pagos con tarjeta de las reservas de entradas y de las compras de merch.
//
// POST /api/pagos  { tipo: "reserva" | "compra", id, tarjeta: { titular, numero, vencimiento, cvv } }

const express = require("express");
const pool = require("../db");
const { verificarToken, requerirRol } = require("../middleware/auth");
const { limitePagos } = require("../middleware/limites");
const { validarTarjeta, cobrar } = require("../utils/pasarela");
const {
  vencerReservas,
  avisarReservaConfirmada,
} = require("../utils/reservas");
const { vencerCompras, SELECT_COMPRA } = require("../utils/compras");
const { avisarPago } = require("../utils/notificacionesMerch");

const router = express.Router();
router.use(verificarToken, requerirRol("fan"));

class ErrorPago extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

// Bloquea la reserva, comprueba que sea del fan y esté por pagar. Devuelve monto y detalle.
async function prepararReserva(client, id, usuario) {
  const { rows } = await client.query(
    `SELECT r.estado, r.nombre_usuario, r.total::float8 AS total, r.cantidad,
            r.fecha_vencimiento < NOW() AS vencida, e.nombre, e.estado AS evento_estado
       FROM reserva r JOIN evento e ON e.id_evento = r.id_evento
      WHERE r.id_reserva = $1
        FOR UPDATE OF r`,
    [id],
  );
  const r = rows[0];
  if (!r) throw new ErrorPago(404, "Reserva no encontrada");
  if (r.nombre_usuario !== usuario)
    throw new ErrorPago(403, "No autorizado para pagar esta reserva");
  if (r.estado === "confirmada" || r.estado === "asistió") {
    throw new ErrorPago(409, "Esta reserva ya está paga.");
  }
  if (r.estado === "cancelada") {
    throw new ErrorPago(
      409,
      "La reserva está cancelada o venció sin pagarse. Volvé a reservar.",
    );
  }
  if (r.evento_estado === "cancelado")
    throw new ErrorPago(409, "El evento fue cancelado.");
  if (r.vencida)
    throw new ErrorPago(
      409,
      "La reserva venció sin pagarse. Volvé a reservar.",
    );
  return {
    monto: r.total,
    descripcion: `${r.cantidad} × entrada · ${r.nombre}`,
  };
}

async function prepararCompra(client, id, usuario) {
  const { rows } = await client.query(
    `SELECT estado, nombre_usuario, total::float8 AS total,
            fecha_vencimiento < NOW() AS vencida
       FROM compra WHERE id_compra = $1 FOR UPDATE`,
    [id],
  );
  const c = rows[0];
  if (!c) throw new ErrorPago(404, "Compra no encontrada");
  if (c.nombre_usuario !== usuario)
    throw new ErrorPago(403, "No autorizado para pagar esta compra");
  if (c.estado === "cancelada")
    throw new ErrorPago(409, "La compra está cancelada o venció sin pagarse.");
  if (c.estado !== "pago_pendiente")
    throw new ErrorPago(409, "Esta compra ya está paga.");
  if (c.vencida) throw new ErrorPago(409, "La compra venció sin pagarse.");
  return { monto: c.total, descripcion: `Compra de merch #${id}` };
}

router.post("/", limitePagos, async (req, res) => {
  const { tipo, id, tarjeta: datosTarjeta } = req.body ?? {};
  const usuario = req.user.nombre_usuario;

  if (tipo !== "reserva" && tipo !== "compra") {
    return res.status(400).json({ error: "Tipo de pago no válido" });
  }
  if (!/^\d+$/.test(String(id ?? ""))) {
    return res
      .status(404)
      .json({
        error:
          tipo === "reserva" ? "Reserva no encontrada" : "Compra no encontrada",
      });
  }
  const { tarjeta, error } = validarTarjeta(datosTarjeta);
  if (error) return res.status(400).json({ error });

  const client = await pool.connect();
  try {
    // Lo vencido se cancela antes de cobrar, así nunca se cobra algo que ya no existe
    await (tipo === "reserva" ? vencerReservas() : vencerCompras());

    await client.query("BEGIN");
    const { monto, descripcion } = await (
      tipo === "reserva" ? prepararReserva : prepararCompra
    )(client, Number(id), usuario);

    const r = await cobrar({ monto, descripcion, tarjeta });
    const { rows } = await client.query(
      `INSERT INTO pago (nombre_usuario, id_reserva, id_compra, monto, estado, proveedor,
                         referencia, marca, ultimos4, motivo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id_pago, estado, monto::float8 AS monto, referencia, marca, ultimos4`,
      [
        usuario,
        tipo === "reserva" ? Number(id) : null,
        tipo === "compra" ? Number(id) : null,
        monto,
        r.estado,
        r.proveedor,
        r.referencia,
        r.marca,
        r.ultimos4,
        r.motivo,
      ],
    );
    const pago = rows[0];

    if (r.estado !== "aprobado") {
      await client.query("COMMIT");
      return res.status(402).json({ error: r.motivo, pago });
    }

    if (tipo === "reserva") {
      await client.query(
        "UPDATE reserva SET estado = 'confirmada', fecha_vencimiento = NULL WHERE id_reserva = $1",
        [id],
      );
    } else {
      await client.query(
        "UPDATE compra SET estado = 'en_preparacion' WHERE id_compra = $1",
        [id],
      );
    }
    await client.query("COMMIT");

    // Avisos y respuesta, ya con el pago guardado
    if (tipo === "reserva") {
      await avisarReservaConfirmada(Number(id));
      return res
        .status(201)
        .json({ mensaje: "Pago aprobado, reserva confirmada", pago });
    }
    const { rows: compras } = await pool.query(
      `${SELECT_COMPRA} WHERE c.id_compra = $1`,
      [id],
    );
    await avisarPago(compras[0]);
    res
      .status(201)
      .json({ mensaje: "Pago aprobado", pago, compra: compras[0] });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    if (error instanceof ErrorPago)
      return res.status(error.status).json({ error: error.message });
    console.error("Error al procesar el pago:", error.message);
    res.status(500).json({ error: "Error interno del servidor" });
  } finally {
    client.release();
  }
});

module.exports = router;
