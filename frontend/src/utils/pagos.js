import { API } from "./api";

// Paga una reserva o una compra con tarjeta (POST /api/pagos).
// El monto lo calcula el servidor: acá solo se manda qué se paga y la tarjeta.
// Si el pago no se aprueba (tarjeta rechazada, reserva vencida...) lanza un Error con el
// mensaje del servidor, que la pasarela muestra tal cual.
export async function pagarConTarjeta(tipo, id, tarjeta, token) {
  const res = await fetch(`${API}/api/pagos`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ tipo, id, tarjeta }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "No pudimos procesar el pago");
  return data;
}

// "Visa ···· 4242"
export const textoTarjeta = (pago) =>
  pago?.ultimos4 ? `${pago.marca || "Tarjeta"} ···· ${pago.ultimos4}` : "";

// Segundos -> "12:05"
export function minutosYSegundos(segundos) {
  const s = Math.max(0, Math.floor(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
