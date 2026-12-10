import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Paginacion from "../components/Paginacion";
import ModalConfirmacion from "../components/ModalConfirmacion";
import PasarelaPago from "../components/PasarelaPago";
import FiltroCompras, {
  FILTROS_INICIALES,
  filtrarCompras,
} from "../components/FiltroCompras";
import { usePaginacion } from "../utils/paginacion";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { ESTADOS_COMPRA, fechaLarga, pedirMerch } from "../utils/merch";
import { formatearPrecio } from "../utils/formularios";
import { pagarConTarjeta, textoTarjeta } from "../utils/pagos";

const POR_PAGINA = 5;

// Feature 16: el fan ve sus compras de merch, las paga, las cancela y confirma la recepción
export default function MisCompras() {
  const { token } = useAuth();
  const toast = useToast();
  const [compras, setCompras] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [aPagar, setAPagar] = useState(null); // compra en la pasarela
  const [aCancelar, setACancelar] = useState(null); // compra en la confirmación
  const [cancelando, setCancelando] = useState(false);

  async function cargar() {
    try {
      setCompras(await pedirMerch("/compras/mias", token));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibles = useMemo(
    () => filtrarCompras(compras, filtros),
    [compras, filtros],
  );
  const pag = usePaginacion(visibles, POR_PAGINA);

  function cambiarFiltros(nuevos) {
    setFiltros(nuevos);
    pag.setPagina(1);
  }

  // Lo llama la pasarela: el pago lo aprueba o rechaza el servidor
  async function pagar(tarjeta) {
    try {
      await pagarConTarjeta("compra", aPagar.id_compra, tarjeta, token);
    } finally {
      cargar(); // si venció o cambió, la lista se actualiza igual
    }
  }

  async function cancelar() {
    setCancelando(true);
    try {
      const r = await pedirMerch(`/compras/${aCancelar.id_compra}/cancelar`, token, {
        metodo: "PUT",
      });
      toast.exito(
        r.reembolso > 0
          ? `Compra cancelada. Te reembolsamos ${formatearPrecio(r.reembolso)}.`
          : "Compra cancelada.",
      );
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCancelando(false);
      setACancelar(null);
      cargar();
    }
  }

  async function marcarRecibida(c) {
    try {
      await pedirMerch(`/compras/${c.id_compra}/recibida`, token, {
        metodo: "PUT",
      });
      toast.exito("¡Gracias! Marcamos la compra como recibida.");
    } catch (e) {
      toast.error(e.message);
    }
    cargar();
  }

  return (
    <div className="min-h-screen bg-tinta text-crema flex flex-col">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 pt-28 pb-12 max-w-4xl">
        <h1 className="text-4xl font-black mb-8">
          Mis <span className="text-fucsia">Compras</span>
        </h1>

        {error && (
          <p
            role="alert"
            className="mb-4 px-4 py-2 rounded-xl bg-mandarina/15 border border-mandarina text-mandarina text-sm"
          >
            {error}
          </p>
        )}

        {cargando ? (
          <p className="text-center text-crema/60 animate-pulse">
            Cargando tus compras...
          </p>
        ) : compras.length === 0 ? (
          <div className="bg-crema/5 p-10 rounded-2xl text-center border border-crema/20">
            <p className="text-xl mb-4 text-crema/80">
              Todavía no compraste merchandising.
            </p>
            <Link
              to="/"
              className="inline-block bg-fucsia hover:bg-chicle text-tinta px-6 py-3 rounded-full font-bold transition-colors"
            >
              Explorar artistas
            </Link>
          </div>
        ) : (
          <>
            <FiltroCompras
              compras={compras}
              filtros={filtros}
              onCambiar={cambiarFiltros}
              cantidad={visibles.length}
            />

            {visibles.length === 0 ? (
              <p className="bg-crema/5 border border-crema/20 rounded-2xl p-8 text-center text-crema/70">
                No hay compras que coincidan con el filtro.
              </p>
            ) : (
              <div id="lista-compras" className="space-y-4 scroll-mt-28">
                {pag.visibles.map((c) => {
                  const estado = ESTADOS_COMPRA[c.estado];
                  return (
                    <article
                      key={c.id_compra}
                      className="bg-crema/5 border border-crema/20 p-6 rounded-2xl space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-bold">
                            <Link
                              to={`/usuario/${encodeURIComponent(c.nombre_artista)}`}
                              className="hover:text-cielo"
                            >
                              {c.nombre_artistico}
                            </Link>
                          </p>
                          <p className="text-crema/60 text-sm">
                            Compra #{c.id_compra} · {fechaLarga(c.fecha)}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 text-xs font-bold uppercase rounded-full border ${estado.clases}`}
                        >
                          {estado.texto}
                        </span>
                      </div>

                      <ul className="divide-y divide-crema/10">
                        {c.items.map((i, n) => (
                          <li
                            key={n}
                            className="flex justify-between py-2 text-sm"
                          >
                            <span>
                              {i.cantidad} × {i.nombre}
                            </span>
                            <span className="text-crema/70">
                              {formatearPrecio(i.precio_unitario * i.cantidad)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex justify-between items-center">
                        <span className="text-crema/70">Total</span>
                        <span className="font-black text-sol text-xl">
                          {formatearPrecio(c.total)}
                        </span>
                      </div>

                      {c.pago && (
                        <p
                          className={`text-sm ${c.pago.estado === "reembolsado" ? "text-crema/60" : "text-cielo"}`}
                        >
                          {c.pago.estado === "reembolsado"
                            ? `Reembolsada a ${textoTarjeta(c.pago)}`
                            : `✓ Pagada con ${textoTarjeta(c.pago)}`}
                          {c.pago.referencia && ` · Op. ${c.pago.referencia}`}
                        </p>
                      )}

                      {c.estado === "pago_pendiente" && (
                        <div className="space-y-2">
                          {c.fecha_vencimiento && (
                            <p className="text-sol text-sm">
                              Pagala antes del {fechaLarga(c.fecha_vencimiento)}{" "}
                              o se cancela sola.
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => setAPagar(c)}
                              className="bg-fucsia hover:bg-chicle text-tinta font-bold py-2 px-6 rounded-full transition"
                            >
                              Pagar
                            </button>
                            <button
                              onClick={() => setACancelar(c)}
                              className="border border-mandarina text-mandarina hover:bg-mandarina hover:text-tinta font-bold py-2 px-6 rounded-full transition"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}

                      {c.estado === "en_preparacion" && (
                        <button
                          onClick={() => setACancelar(c)}
                          className="border border-mandarina text-mandarina hover:bg-mandarina hover:text-tinta font-bold py-2 px-6 rounded-full transition"
                        >
                          Cancelar compra
                        </button>
                      )}

                      {c.estado === "en_camino" && (
                        <button
                          onClick={() => marcarRecibida(c)}
                          className="bg-sol hover:bg-chicle text-tinta font-bold py-2 px-6 rounded-full transition"
                        >
                          Ya la recibí
                        </button>
                      )}
                    </article>
                  );
                })}

                <Paginacion
                  pagina={pag.pagina}
                  total={pag.total}
                  desde={pag.desde}
                  hasta={pag.hasta}
                  cantidad={visibles.length}
                  etiqueta="compras"
                  onCambiar={pag.setPagina}
                  anclaId="lista-compras"
                />
              </div>
            )}
          </>
        )}
      </main>
      <Footer />

      <PasarelaPago
        abierto={!!aPagar}
        total={aPagar ? aPagar.total : 0}
        resumen={
          aPagar
            ? `Compra #${aPagar.id_compra} · ${aPagar.nombre_artistico}`
            : ""
        }
        mensajeListo="Tu compra pasa a preparación."
        onCerrar={() => setAPagar(null)}
        onPagar={pagar}
      />

      <ModalConfirmacion
        abierto={!!aCancelar}
        titulo="Cancelar compra"
        mensaje={
          aCancelar
            ? `¿Cancelar la compra #${aCancelar.id_compra}? Los artículos vuelven al stock${aCancelar.estado === "en_preparacion" ? " y te reembolsamos el pago" : ""}.`
            : ""
        }
        textoConfirmar="Cancelar compra"
        procesando={cancelando}
        onConfirmar={cancelar}
        onCancelar={() => setACancelar(null)}
      />
    </div>
  );
}