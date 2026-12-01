import { useEffect, useRef, useState } from "react";
import { formatearPrecio } from "../utils/formularios";

// Pasarela de pago SIMULADA (solo para la defensa): no se envía ni se guarda
// ningún dato de la tarjeta. Solo valida el formato y espera un momento, como
// una pasarela real.
//
// Tarjetas de prueba:
//   4242 4242 4242 4242  -> aprobada
//   4000 0000 0000 0002  -> rechazada
//
// Props:
//   abierto     boolean
//   total       número a mostrar
//   resumen     texto corto, ej. "2 × Remera Morat"
//   onCerrar    () => void
//   onAprobado  async () => void   se ejecuta cuando el pago "se aprueba"
//                                  (acá se crea/paga la compra en el backend)
const RECHAZADA = "4000000000000002";

const soloDigitos = (t) => t.replace(/\D/g, "");
const formatearNumero = (t) =>
  soloDigitos(t)
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
const formatearVencimiento = (t) => {
  const d = soloDigitos(t).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function vencimientoValido(v) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m) return false;
  const mes = Number(m[1]);
  const anio = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return false;
  const hoy = new Date();
  return anio > hoy.getFullYear() || (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1);
}

const CAMPO =
  "w-full px-4 py-2.5 rounded-xl bg-crema/10 border border-crema/25 text-crema placeholder:text-crema/40 focus:outline-none focus:border-fucsia";

export default function PasarelaPago({ abierto, total, resumen, onCerrar, onAprobado }) {
  const [titular, setTitular] = useState("");
  const [numero, setNumero] = useState("");
  const [vence, setVence] = useState("");
  const [cvv, setCvv] = useState("");
  const [error, setError] = useState("");
  const [paso, setPaso] = useState("formulario"); // formulario | procesando | listo
  const primerCampo = useRef(null);

  // Al abrir: formulario limpio y foco en el primer campo
  useEffect(() => {
    if (!abierto) return;
    setTitular("");
    setNumero("");
    setVence("");
    setCvv("");
    setError("");
    setPaso("formulario");
    setTimeout(() => primerCampo.current?.focus(), 50);
  }, [abierto]);

  // Escape cierra (salvo mientras procesa)
  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e) => {
      if (e.key === "Escape" && paso !== "procesando") onCerrar();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto, paso, onCerrar]);

  if (!abierto) return null;

  async function pagar(e) {
    e.preventDefault();
    setError("");

    const digitos = soloDigitos(numero);
    if (titular.trim().length < 3) return setError("Ingresá el nombre del titular");
    if (digitos.length !== 16) return setError("El número de tarjeta debe tener 16 dígitos");
    if (!vencimientoValido(vence)) return setError("La fecha de vencimiento no es válida");
    if (!/^\d{3}$/.test(cvv)) return setError("El código de seguridad debe tener 3 dígitos");

    setPaso("procesando");
    await esperar(1800); // "hablando con el banco"

    if (digitos === RECHAZADA) {
      setPaso("formulario");
      return setError("El banco rechazó la tarjeta. Probá con otra.");
    }

    try {
      await onAprobado();
      setPaso("listo");
      await esperar(1200);
      onCerrar();
    } catch (err) {
      setPaso("formulario");
      setError(err.message || "No pudimos completar la compra");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-tinta/80"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && paso !== "procesando") onCerrar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-pago"
        className="w-full max-w-md bg-tinta border border-crema/25 rounded-2xl p-6 text-crema shadow-xl"
      >
        {paso === "listo" ? (
          <div className="text-center py-8 space-y-3" role="status">
            <p className="text-5xl text-sol" aria-hidden="true">✓</p>
            <h2 className="text-2xl font-black">¡Pago aprobado!</h2>
            <p className="text-crema/70">Te llevamos a tus compras…</p>
          </div>
        ) : (
          <form onSubmit={pagar} className="space-y-4" noValidate>
            <div>
              <h2 id="titulo-pago" className="text-2xl font-black">
                Pagar con <span className="text-fucsia">tarjeta</span>
              </h2>
              <p className="text-sm text-crema/70 mt-1">{resumen}</p>
              <p className="text-sol font-black text-2xl mt-1">{formatearPrecio(total)}</p>
            </div>

            <p className="text-xs px-3 py-2 rounded-xl bg-sol/15 border border-sol text-sol">
              Simulación para la demo: no se cobra nada ni se guardan datos.
              Aprobada: 4242 4242 4242 4242 · Rechazada: 4000 0000 0000 0002
            </p>

            <label className="block text-sm font-bold">
              Titular
              <input
                ref={primerCampo}
                value={titular}
                onChange={(e) => setTitular(e.target.value)}
                autoComplete="cc-name"
                maxLength={60}
                className={`${CAMPO} mt-1 font-normal`}
              />
            </label>

            <label className="block text-sm font-bold">
              Número de tarjeta
              <input
                value={numero}
                onChange={(e) => setNumero(formatearNumero(e.target.value))}
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="0000 0000 0000 0000"
                className={`${CAMPO} mt-1 font-normal`}
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-bold">
                Vencimiento
                <input
                  value={vence}
                  onChange={(e) => setVence(formatearVencimiento(e.target.value))}
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/AA"
                  className={`${CAMPO} mt-1 font-normal`}
                />
              </label>
              <label className="block text-sm font-bold">
                CVV
                <input
                  value={cvv}
                  onChange={(e) => setCvv(soloDigitos(e.target.value).slice(0, 3))}
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder="123"
                  className={`${CAMPO} mt-1 font-normal`}
                />
              </label>
            </div>

            {error && (
              <p role="alert" className="text-sm font-bold text-mandarina">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onCerrar}
                disabled={paso === "procesando"}
                className="flex-1 border border-crema/40 hover:border-crema py-2.5 rounded-full font-bold transition disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={paso === "procesando"}
                className="flex-1 bg-fucsia hover:bg-chicle text-tinta py-2.5 rounded-full font-bold transition disabled:opacity-70"
              >
                {paso === "procesando" ? "Procesando pago…" : `Pagar ${formatearPrecio(total)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
