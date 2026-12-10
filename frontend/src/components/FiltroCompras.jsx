import { ESTADOS_COMPRA } from "../utils/merch";

// Filtro de "Mis compras": por estado, por texto (artículo o artista) y orden.
//
// Uso en la página:
//   const [filtros, setFiltros] = useState(FILTROS_INICIALES);
//   const visibles = useMemo(() => filtrarCompras(compras, filtros), [compras, filtros]);
//   <FiltroCompras compras={compras} filtros={filtros} onCambiar={setFiltros} cantidad={visibles.length} />

export const FILTROS_INICIALES = { estado: "todas", texto: "", orden: "recientes" };

const ORDENES = {
  recientes: { texto: "Más recientes", fn: (a, b) => new Date(b.fecha) - new Date(a.fecha) },
  antiguas: { texto: "Más antiguas", fn: (a, b) => new Date(a.fecha) - new Date(b.fecha) },
  mayor: { texto: "Mayor total", fn: (a, b) => b.total - a.total },
  menor: { texto: "Menor total", fn: (a, b) => a.total - b.total },
};

const sinTildes = (t) =>
  String(t ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export function filtrarCompras(compras, { estado, texto, orden }) {
  const buscado = sinTildes(texto.trim());
  const lista = compras.filter((c) => {
    if (estado !== "todas" && c.estado !== estado) return false;
    if (!buscado) return true;
    const donde = sinTildes(
      [c.nombre_artistico, c.nombre_artista, `#${c.id_compra}`, ...c.items.map((i) => i.nombre)].join(" "),
    );
    return donde.includes(buscado);
  });
  return lista.sort(ORDENES[orden].fn);
}

export default function FiltroCompras({ compras, filtros, onCambiar, cantidad }) {
  const cambiar = (parte) => onCambiar({ ...filtros, ...parte });
  const hayFiltros =
    filtros.estado !== "todas" || filtros.texto !== "" || filtros.orden !== "recientes";

  // Cuántas compras hay en cada estado (solo se muestran los que existen)
  const porEstado = compras.reduce((m, c) => ({ ...m, [c.estado]: (m[c.estado] ?? 0) + 1 }), {});
  const chips = [
    { id: "todas", texto: "Todas", n: compras.length },
    ...Object.keys(ESTADOS_COMPRA)
      .filter((id) => porEstado[id])
      .map((id) => ({ id, texto: ESTADOS_COMPRA[id].texto, n: porEstado[id] })),
  ];

  return (
    <section aria-label="Filtrar compras" className="mb-6 space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Estado de la compra">
        {chips.map((c) => {
          const activo = filtros.estado === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={activo}
              onClick={() => cambiar({ estado: c.id })}
              className={`px-4 py-1.5 rounded-full border text-sm font-bold transition ${
                activo
                  ? "bg-fucsia border-fucsia text-tinta"
                  : "border-crema/30 text-crema/80 hover:border-fucsia hover:text-crema"
              }`}
            >
              {c.texto} <span className="opacity-70">({c.n})</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex-grow min-w-[12rem]">
          <span className="sr-only">Buscar por artículo o artista</span>
          <input
            type="search"
            value={filtros.texto}
            onChange={(e) => cambiar({ texto: e.target.value })}
            placeholder="Buscar por artículo o artista"
            className="w-full px-4 py-2 rounded-full bg-crema/10 border border-crema/25 text-crema placeholder:text-crema/50 focus:outline-none focus:border-fucsia"
          />
        </label>

        <label className="flex items-center gap-2 text-crema/80">
          Ordenar
          <select
            value={filtros.orden}
            onChange={(e) => cambiar({ orden: e.target.value })}
            className="px-3 py-2 rounded-full bg-crema/10 border border-crema/25 text-crema"
          >
            {Object.entries(ORDENES).map(([id, o]) => (
              <option key={id} value={id}>
                {o.texto}
              </option>
            ))}
          </select>
        </label>

        {hayFiltros && (
          <button
            type="button"
            onClick={() => onCambiar(FILTROS_INICIALES)}
            className="font-bold text-cielo hover:text-crema"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <p role="status" className="text-crema/60 text-sm">
        {cantidad === 1 ? "1 compra" : `${cantidad} compras`}
      </p>
    </section>
  );
}