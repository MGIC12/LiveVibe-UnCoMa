// Reglas de las reservas de entradas, compartidas por la ruta y por el chatbot.
const pool = require("../db");
const { notificarUsuario } = require("../middleware/notificaciones");

// Cuántas entradas se pueden reservar de una sola vez
const MAX_ENTRADAS_POR_RESERVA = 10;

// Cantidad pedida: si no se manda, es 1. Devuelve null si no es un entero entre 1 y el máximo.
function leerCantidad(valor) {
  if (valor === undefined || valor === null || valor === "") return 1;
  const n = Number(valor);
  return Number.isInteger(n) && n >= 1 && n <= MAX_ENTRADAS_POR_RESERVA
    ? n
    : null;
}

const textoEntradas = (n) => (n === 1 ? "una entrada" : n + " entradas");

// Minutos que tiene el fan para pagar una reserva antes de que se cancele sola
const MINUTOS_PARA_PAGAR = Number(process.env.RESERVA_MINUTOS_PAGO) || 15;

// Las reservas pendientes de pago que se pasaron de tiempo se cancelan y las entradas
// vuelven al stock. Se llama antes de reservar, de pagar y de listar, y cada minuto.
async function vencerReservas() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `UPDATE reserva SET estado = 'cancelada'
        WHERE estado = 'pendiente' AND fecha_vencimiento < NOW()
        RETURNING id_evento, cantidad`,
    );
    for (const r of rows) {
      await client.query(
        "UPDATE entrada SET stock = stock + $2 WHERE id_evento = $1 AND tipo_acceso = 'General'",
        [r.id_evento, r.cantidad],
      );
    }
    await client.query("COMMIT");
    return rows.length;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function vencerReservasSeguro() {
  try {
    await vencerReservas();
  } catch (err) {
    console.error("No se pudieron vencer las reservas pendientes:", err);
  }
}

// Avisos al artista cuando una reserva queda confirmada (reserva gratis o ya pagada).
// Van después de confirmar y nunca lanzan errores.
async function avisarReservaConfirmada(idReserva) {
  try {
    const { rows } = await pool.query(
      `SELECT r.nombre_usuario, r.cantidad, r.id_evento, e.nombre, e.nombre_artista,
              (SELECT COALESCE(SUM(stock), 0)::int FROM entrada
                WHERE id_evento = e.id_evento AND tipo_acceso = 'General') AS quedan
         FROM reserva r JOIN evento e ON e.id_evento = r.id_evento
        WHERE r.id_reserva = $1`,
      [idReserva],
    );
    const r = rows[0];
    if (!r?.nombre_artista) return;
    await notificarUsuario(
      r.nombre_artista,
      "nueva_reserva",
      `${r.nombre_usuario} reservó ${textoEntradas(r.cantidad)} para ${r.nombre}`,
      { idEvento: r.id_evento, origen: r.nombre_usuario },
    );
    if (r.quedan === 0) {
      await notificarUsuario(
        r.nombre_artista,
        "entradas_agotadas",
        `Se agotaron las entradas de ${r.nombre}`,
        { idEvento: r.id_evento },
      );
    }
  } catch (error) {
    console.error("No se pudo avisar la reserva:", error);
  }
}

module.exports = {
  MAX_ENTRADAS_POR_RESERVA,
  MINUTOS_PARA_PAGAR,
  leerCantidad,
  textoEntradas,
  vencerReservas,
  vencerReservasSeguro,
  avisarReservaConfirmada,
};
