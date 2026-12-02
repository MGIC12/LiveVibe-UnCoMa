// Pasarela de pago.

// Reglas de seguridad que se mantienen con cualquier proveedor:
//  - el monto lo calcula el servidor desde la base de datos, nunca lo manda el cliente;
//  - el número completo de la tarjeta y el CVV no se guardan ni se escriben en el log:
//    solo la marca y los últimos 4 dígitos.

// Tarjetas de prueba del proveedor simulado (cualquier otra tarjeta válida se aprueba):
//   4242 4242 4242 4242 -> aprobada
//   4000 0000 0000 0002 -> rechazada por el banco
//   4000 0000 0000 9995 -> fondos insuficientes
const crypto = require("crypto");

const RECHAZOS = {
  4000000000000002: "El banco rechazó la tarjeta. Probá con otra.",
  4000000000009995: "La tarjeta no tiene fondos suficientes.",
};

const soloDigitos = (t) => String(t ?? "").replace(/\D/g, "");

function luhnValido(numero) {
  let suma = 0;
  let doble = false;
  for (let i = numero.length - 1; i >= 0; i--) {
    let d = Number(numero[i]);
    if (doble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    suma += d;
    doble = !doble;
  }
  return suma % 10 === 0;
}

function marcaDe(numero) {
  if (/^4/.test(numero)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(numero)) return "Mastercard";
  return "Tarjeta";
}

// Devuelve { tarjeta } con los datos limpios, o { error } si algún dato no es válido
function validarTarjeta(t, hoy = new Date()) {
  if (!t || typeof t !== "object")
    return { error: "Faltan los datos de la tarjeta" };

  const titular = String(t.titular ?? "").trim();
  const numero = soloDigitos(t.numero);
  const cvv = soloDigitos(t.cvv);
  const venc = /^(\d{2})\/(\d{2})$/.exec(String(t.vencimiento ?? "").trim());

  if (titular.length < 3 || titular.length > 60) {
    return { error: "Ingresá el nombre del titular" };
  }
  if (numero.length !== 16 || !luhnValido(numero)) {
    return { error: "El número de tarjeta no es válido" };
  }
  if (!venc) return { error: "La fecha de vencimiento no es válida" };
  const mes = Number(venc[1]);
  const anio = 2000 + Number(venc[2]);
  const vigente =
    mes >= 1 &&
    mes <= 12 &&
    (anio > hoy.getFullYear() ||
      (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1));
  if (!vigente)
    return { error: "La tarjeta está vencida o la fecha no es válida" };
  if (!/^\d{3}$/.test(cvv))
    return { error: "El código de seguridad debe tener 3 dígitos" };

  return { tarjeta: { titular, numero, cvv, vencimiento: t.vencimiento } };
}

const proveedores = {
  simulada: {
    async cobrar({ tarjeta }) {
      const referencia =
        "SIM-" + crypto.randomBytes(5).toString("hex").toUpperCase();
      const motivo = RECHAZOS[tarjeta.numero];
      return motivo
        ? { estado: "rechazado", referencia, motivo }
        : { estado: "aprobado", referencia, motivo: null };
    },
  },
};

const NOMBRE_PROVEEDOR = proveedores[process.env.PASARELA]
  ? process.env.PASARELA
  : "simulada";

// Cobra y devuelve lo que hay que guardar del pago (sin datos sensibles)
async function cobrar({ monto, descripcion, tarjeta }) {
  const r = await proveedores[NOMBRE_PROVEEDOR].cobrar({
    monto,
    descripcion,
    tarjeta,
  });
  return {
    ...r,
    proveedor: NOMBRE_PROVEEDOR,
    marca: marcaDe(tarjeta.numero),
    ultimos4: tarjeta.numero.slice(-4),
  };
}

// Marca como reembolsado el pago aprobado de una reserva o de una compra (si lo hay).
// Devuelve el monto reembolsado (0 si no había nada pagado). Va dentro de la transacción de quien cancela, así que o se cancela y se reembolsa, o no pasa ninguna de las dos cosas.
async function reembolsar(client, { id_reserva = null, id_compra = null }) {
  const { rows } = await client.query(
    `UPDATE pago SET estado = 'reembolsado'
      WHERE estado = 'aprobado'
        AND (($1::int IS NOT NULL AND id_reserva = $1) OR ($2::int IS NOT NULL AND id_compra = $2))
      RETURNING monto::float8 AS monto`,
    [id_reserva, id_compra],
  );
  return rows.reduce((s, r) => s + r.monto, 0);
}

module.exports = { validarTarjeta, cobrar, reembolsar, luhnValido };
