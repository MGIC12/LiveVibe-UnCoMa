import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ImagenEvento from "../components/ImagenEvento";
import Paginacion from "../components/Paginacion";
import { usePaginacion } from "../utils/paginacion";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { API } from "../utils/api";
import { formatearPrecio } from "../utils/formularios";
import { primeraMayuscula } from "../utils/tiempo";
import { descargarICS } from "../utils/calendario";
import { EsqueletoLista } from "../components/Esqueleto";
import { textoEntradas } from "../utils/reservas";
import PasarelaPago from "../components/PasarelaPago";
import { pagarConTarjeta, textoTarjeta, minutosYSegundos } from "../utils/pagos";

const sinTildes = (t) =>
  String(t ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const ORDENES = {
  defecto: "Por defecto",
  cercana: "Fecha más cercana",
  lejana: "Fecha más lejana",
};

const POR_PAGINA = 6; // 3 columnas x 2 filas en pantallas grandes

const PESTANAS = [
  {
    id: "proximas",
    texto: "Próximas",
    vacio: "No tenés entradas para próximos shows.",
  },
  {
    id: "pasadas",
    texto: "Pasadas",
    vacio: "Todavía no tenés entradas de shows que ya pasaron.",
  },
  {
    id: "canceladas",
    texto: "Canceladas",
    vacio: "No tenés reservas canceladas.",
  },
];

// Las reservas viejas no guardaron el total: se calcula con el precio de la entrada
const totalDe = (r) =>
  r.total > 0 ? r.total : (r.precio ?? 0) * (r.cantidad ?? 1);

// En cuál de las tres pestañas va cada reserva
function categoria(r, hoy) {
  if (r.estado === "cancelada" || r.evento_estado === "cancelado")
    return "canceladas";
  return r.evento_fecha < hoy ? "pasadas" : "proximas";
}

function EtiquetaEstado({ r }) {
  const cancelado = r.evento_estado === "cancelado" || r.estado === "cancelada";
  const texto =
    r.evento_estado === "cancelado"
      ? "Evento cancelado"
      : r.estado === "pendiente"
        ? "Pendiente de pago"
        : primeraMayuscula(r.estado);
  return (
    <span
      className={`px-3 py-1 text-xs font-bold uppercase rounded-full border backdrop-blur-sm ${
        cancelado
          ? "bg-tinta/80 text-mandarina border-mandarina"
          : r.estado === "asistió" || r.estado === "pendiente"
            ? "bg-tinta/80 text-sol border-sol"
            : "bg-tinta/80 text-cielo border-cielo"
      }`}
    >
      {texto}
    </span>
  );
}

function TarjetaEntrada({ r, hoy, restante, onCancelar, onPagar }) {
  const eventoCancelado = r.evento_estado === "cancelado";
  const reservaCancelada = r.estado === "cancelada";
  const puedeCancelar =
    !reservaCancelada && !eventoCancelado && r.evento_fecha >= hoy;
  const porPagar = r.estado === "pendiente" && puedeCancelar;
  const totalPagar = totalDe(r);
  const fecha = new Date(`${r.evento_fecha}T00:00:00`);
  const cantidad = r.cantidad ?? 1;
  const lugar = [r.lugar, r.ciudad].filter(Boolean).join(", ");

  return (
    <article
      className={`bg-crema/5 border border-crema/20 rounded-2xl overflow-hidden flex flex-col transition hover:border-fucsia/50 ${
        eventoCancelado || reservaCancelada ? "opacity-80" : ""
      }`}
    >
      {/* Portada con la fecha y el estado encima */}
      <Link
        to={`/evento/${r.id_evento}`}
        className="relative block"
        aria-label={`Ver ${r.evento_nombre}`}
      >
        <ImagenEvento
          evento={{
            id_evento: r.id_evento,
            nombre: r.evento_nombre,
            imagen_url: r.imagen_url,
          }}
          className="w-full aspect-[16/8] object-cover"
        />
        <span className="absolute top-3 left-3 w-12 text-center bg-tinta/85 border border-crema/25 rounded-xl py-1 backdrop-blur-sm">
          <span className="block text-xl font-black leading-none">
            {fecha.getDate()}
          </span>
          <span className="block text-[10px] font-bold uppercase text-crema/70">
            {fecha.toLocaleString("es-AR", { month: "short" }).replace(".", "")}
          </span>
        </span>
        <span className="absolute top-3 right-3">
          <EtiquetaEstado r={r} />
        </span>
      </Link>

      <div className="p-4 flex flex-col gap-3 flex-grow">
        <div className="space-y-1 min-w-0">
          <Link
            to={`/evento/${r.id_evento}`}
            className="block text-lg font-bold leading-tight text-crema hover:text-cielo transition-colors line-clamp-2"
          >
            {r.evento_nombre}
          </Link>
          {lugar && (
            <p className="text-sm text-crema/70 truncate">📍 {lugar}</p>
          )}
          <p className="text-sm text-crema/70">
            📅{" "}
            {primeraMayuscula(
              fecha.toLocaleDateString("es-AR", {
                weekday: "long",
                day: "numeric",
                month: "long",
              }),
            )}
            {r.hora_apertura ? ` · ${r.hora_apertura} hs` : ""}
          </p>
          {eventoCancelado && (
            <p className="text-mandarina text-sm">
              El artista canceló este evento.
            </p>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-crema/10 pt-3">
          <p className="text-sm font-semibold text-crema/80">
            🎟️ {textoEntradas(cantidad)}
          </p>
          {r.precio != null && (
            <p className="text-right">
              <span className="block text-sol font-black text-lg leading-none">
                {formatearPrecio(totalPagar)}
              </span>
              {cantidad > 1 && (
                <span className="text-[11px] text-crema/60">
                  {formatearPrecio(r.precio)} c/u
                </span>
              )}
            </p>
          )}
        </div>

        {r.pago && (
          <p
            className={`text-xs ${r.pago.estado === "reembolsado" ? "text-crema/60" : "text-cielo"}`}
          >
            {r.pago.estado === "reembolsado"
              ? `Reembolsada a ${textoTarjeta(r.pago)}`
              : `✓ Pagada con ${textoTarjeta(r.pago)}`}
            {r.pago.referencia && ` · Op. ${r.pago.referencia}`}
          </p>
        )}

        {porPagar && (
          <div className="space-y-2">
            <p className="text-sol text-sm font-semibold">
              ⏳ Pagá en {minutosYSegundos(restante ?? 0)} o la reserva se
              cancela sola.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onPagar(r)}
                className="bg-fucsia hover:bg-chicle text-tinta font-bold py-2 rounded-full transition text-sm"
              >
                Pagar {formatearPrecio(totalPagar)}
              </button>
              <button
                onClick={() => onCancelar(r)}
                className="border border-mandarina text-mandarina hover:bg-mandarina hover:text-tinta font-bold py-2 rounded-full transition text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {puedeCancelar && !porPagar && (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() =>
                descargarICS({
                  id: r.id_evento,
                  nombre: r.evento_nombre,
                  fecha: r.evento_fecha,
                  hora: r.hora_apertura,
                  lugar: r.lugar,
                  ciudad: r.ciudad,
                  url: `${window.location.origin}/evento/${r.id_evento}`,
                })
              }
              className="border border-cielo text-cielo hover:bg-cielo hover:text-tinta font-bold py-2 rounded-full transition text-sm"
            >
              📅 Calendario
            </button>
            <button
              onClick={() => onCancelar(r)}
              className="border border-mandarina text-mandarina hover:bg-mandarina hover:text-tinta font-bold py-2 rounded-full transition text-sm"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

const MisReservas = () => {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pestana, setPestana] = useState(null); // null = todavía no se eligió una
  const [texto, setTexto] = useState("");
  const [orden, setOrden] = useState("defecto");
  const [aPagar, setAPagar] = useState(null); // reserva en la pasarela
  // Cuenta regresiva de las reservas por pagar: el servidor manda los segundos que
  // quedaban al cargar, y acá se descuenta lo que pasó desde entonces
  const [cargadoEn, setCargadoEn] = useState(() => Date.now());
  const [ahora, setAhora] = useState(() => Date.now());
  const { token } = useAuth();
  const toast = useToast();

  const cargarReservas = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/reservas/mis-reservas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setReservas(await res.json());
        setCargadoEn(Date.now());
        setAhora(Date.now());
      }
    } catch (error) {
      console.error("Error al cargar reservas:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    cargarReservas();
  }, [cargarReservas]);

  const restanteDe = (r) =>
    Math.max(0, (r.segundos_para_pagar ?? 0) - (ahora - cargadoEn) / 1000);
  const hayPendientes = reservas.some((r) => r.estado === "pendiente");

  // El reloj corre solo mientras haya reservas por pagar
  useEffect(() => {
    if (!hayPendientes) return;
    const reloj = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(reloj);
  }, [hayPendientes]);

  // Cuando se acaba el tiempo de la primera en vencer, se vuelve a pedir la lista:
  // el servidor ya la canceló y las entradas volvieron al stock
  useEffect(() => {
    const segundos = reservas
      .filter((r) => r.estado === "pendiente")
      .map((r) => r.segundos_para_pagar ?? 0);
    if (segundos.length === 0) return;
    const espera = setTimeout(cargarReservas, (Math.min(...segundos) + 1) * 1000);
    return () => clearTimeout(espera);
  }, [reservas, cargarReservas]);

  async function pagar(tarjeta) {
    try {
      await pagarConTarjeta("reserva", aPagar.id_reserva, tarjeta, token);
    } finally {
      cargarReservas(); // si venció o cambió, la lista se actualiza igual
    }
  }

  const handleCancelar = async (r) => {
    const id = r.id_reserva;
    const mensaje =
      r.estado === "pendiente"
        ? "¿Cancelar esta reserva? Todavía no pagaste, así que no se te cobra nada."
        : r.total > 0
          ? `¿Cancelar esta reserva? Te reembolsamos ${formatearPrecio(r.total)}.`
          : "¿Estás seguro de cancelar esta reserva?";
    if (!window.confirm(mensaje)) return;

    try {
      const res = await fetch(`${API}/api/reservas/${id}/cancelar`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        toast.exito(
          data.reembolso > 0
            ? `Reserva cancelada. Te reembolsamos ${formatearPrecio(data.reembolso)}.`
            : "Reserva cancelada.",
        );
        cargarReservas(); // Recargar la lista
      } else {
        toast.error(data.error || "No se pudo cancelar la reserva.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error de conexión. Probá de nuevo.");
    }
  };

  const hoy = new Date().toLocaleDateString("en-CA");

  // Próximas: la más cercana primero. Pasadas y canceladas: la más reciente primero.
  const grupos = useMemo(() => {
    const g = { proximas: [], pasadas: [], canceladas: [] };
    const buscado = sinTildes(texto.trim());
    for (const r of reservas) {
      // Búsqueda: por evento, lugar o ciudad
      if (
        buscado &&
        !sinTildes([r.evento_nombre, r.lugar, r.ciudad].join(" ")).includes(
          buscado,
        )
      )
        continue;
      g[categoria(r, hoy)].push(r);
    }
    g.proximas.sort((a, b) => a.evento_fecha.localeCompare(b.evento_fecha));
    g.pasadas.sort((a, b) => b.evento_fecha.localeCompare(a.evento_fecha));
    g.canceladas.sort((a, b) => b.evento_fecha.localeCompare(a.evento_fecha));
    if (orden !== "defecto") {
      const fn =
        orden === "cercana"
          ? (a, b) => a.evento_fecha.localeCompare(b.evento_fecha)
          : (a, b) => b.evento_fecha.localeCompare(a.evento_fecha);
      for (const k of Object.keys(g)) g[k].sort(fn);
    }
    return g;
  }, [reservas, hoy, texto, orden]);

  // Si no eligió pestaña, se abre la primera que tenga algo
  const activa =
    pestana ?? PESTANAS.find((p) => grupos[p.id].length > 0)?.id ?? "proximas";
  const lista = grupos[activa];
  const pag = usePaginacion(lista, POR_PAGINA);
  // Las entradas por pagar todavía no cuentan como tuyas: se avisan aparte
  const total = reservas.reduce(
    (s, r) =>
      categoria(r, hoy) === "proximas" && r.estado !== "pendiente"
        ? s + (r.cantidad ?? 1)
        : s,
    0,
  );
  const porPagar = reservas.filter(
    (r) => r.estado === "pendiente" && categoria(r, hoy) === "proximas",
  ).length;

  const hayFiltros = texto !== "" || orden !== "defecto";

  function limpiarFiltros() {
    setTexto("");
    setOrden("defecto");
    pag.setPagina(1);
  }

  function elegir(id) {
    setPestana(id);
    pag.setPagina(1);
  }

  return (
    <div className="min-h-screen bg-tinta text-crema flex flex-col">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 sm:px-6 pt-28 pb-12 max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <h1 className="text-4xl font-black text-crema">
              Mis <span className="text-fucsia">Entradas</span>
            </h1>
            {!loading && total > 0 && (
              <p className="text-crema/70 mt-1">
                Tenés {textoEntradas(total)} para próximos shows.
              </p>
            )}
            {!loading && porPagar > 0 && (
              <p className="text-sol mt-1 font-semibold">
                {porPagar === 1
                  ? "Tenés 1 reserva por pagar."
                  : `Tenés ${porPagar} reservas por pagar.`}
              </p>
            )}
          </div>
        </div>

        {loading ? (
          <EsqueletoLista texto="Cargando tus entradas..." />
        ) : reservas.length === 0 ? (
          <div className="bg-crema/5 p-10 rounded-2xl text-center border border-crema/20">
            <p className="text-xl mb-4 text-crema/80">
              Todavía no tenés entradas reservadas.
            </p>
            <Link
              to="/"
              className="inline-block bg-fucsia hover:bg-chicle text-tinta px-6 py-3 rounded-full font-bold transition-colors"
            >
              Explorar eventos
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-4 text-sm">
              <label className="flex-grow min-w-[12rem]">
                <span className="sr-only">Buscar por evento, lugar o ciudad</span>
                <input
                  type="search"
                  value={texto}
                  onChange={(e) => {
                    setTexto(e.target.value);
                    pag.setPagina(1);
                  }}
                  placeholder="Buscar por evento, lugar o ciudad"
                  className="w-full px-4 py-2 rounded-full bg-crema/10 border border-crema/25 text-crema placeholder:text-crema/50 focus:outline-none focus:border-fucsia"
                />
              </label>
              <label className="flex items-center gap-2 text-crema/80">
                Ordenar
                <select
                  value={orden}
                  onChange={(e) => {
                    setOrden(e.target.value);
                    pag.setPagina(1);
                  }}
                  className="px-3 py-2 rounded-full bg-crema/10 border border-crema/25 text-crema"
                >
                  {Object.entries(ORDENES).map(([id, t]) => (
                    <option key={id} value={id}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              {hayFiltros && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="font-bold text-cielo hover:text-crema"
                >
                  Limpiar filtros
                </button>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Estado de las entradas"
              className="flex flex-wrap gap-2 mb-6"
            >
              {PESTANAS.map((p) => (
                <button
                  key={p.id}
                  role="tab"
                  aria-selected={activa === p.id}
                  onClick={() => elegir(p.id)}
                  className={`px-4 py-2 rounded-full text-sm font-bold border transition ${
                    activa === p.id
                      ? "bg-fucsia border-fucsia text-tinta"
                      : "border-crema/25 text-crema/80 hover:border-fucsia hover:text-fucsia"
                  }`}
                >
                  {p.texto}{" "}
                  <span
                    className={
                      activa === p.id ? "text-tinta/70" : "text-crema/50"
                    }
                  >
                    {grupos[p.id].length}
                  </span>
                </button>
              ))}
            </div>

            <div id="lista-reservas" className="scroll-mt-28">
              {lista.length === 0 ? (
                <p className="bg-crema/5 border border-crema/20 rounded-2xl p-8 text-center text-crema/70">
                  {texto
                    ? "No hay entradas que coincidan con la búsqueda."
                    : PESTANAS.find((p) => p.id === activa).vacio}
                </p>
              ) : (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {pag.visibles.map((r) => (
                      <TarjetaEntrada
                        key={r.id_reserva}
                        r={r}
                        hoy={hoy}
                        restante={restanteDe(r)}
                        onCancelar={handleCancelar}
                        onPagar={setAPagar}
                      />
                    ))}
                  </div>
                  <Paginacion
                    pagina={pag.pagina}
                    total={pag.total}
                    desde={pag.desde}
                    hasta={pag.hasta}
                    cantidad={lista.length}
                    etiqueta="reservas"
                    onCambiar={pag.setPagina}
                    anclaId="lista-reservas"
                  />
                </>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />

      <PasarelaPago
        abierto={!!aPagar}
        total={aPagar ? totalDe(aPagar) : 0}
        resumen={
          aPagar
            ? `${textoEntradas(aPagar.cantidad ?? 1)} · ${aPagar.evento_nombre}`
            : ""
        }
        mensajeListo="Tu reserva quedó confirmada."
        onCerrar={() => setAPagar(null)}
        onPagar={pagar}
      />
    </div>
  );
};

export default MisReservas;