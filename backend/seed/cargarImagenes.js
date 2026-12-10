// Sube a Cloudinary las fotos de artistas y las imágenes de eventos de backend/seed/datos/artistas.js
// y las enlaza. Se corre DESPUÉS de `npm run seed:demo`.
//
//   docker compose exec backend npm run seed:imagenes             -> sube lo que falta y enlaza
//   docker compose exec backend npm run seed:imagenes -- --forzar -> vuelve a subir todo (si cambiaste una foto)
//
// En "foto" (o "imagen") se puede poner:
//   "deezer"        -> la foto del artista, buscada en Deezer por su nombre (solo para artistas)
//   "https://..."   -> la dirección de una imagen
//   "nombre.jpg"    -> un archivo de backend/seed/imagenes/
//
// Cada imagen se sube con un nombre fijo, así que correrlo de nuevo no duplica nada:
// si ya está en Cloudinary, solo se vuelve a enlazar.

const fs = require("fs");
const path = require("path");
const { v2: cloudinary } = require("cloudinary");
const pool = require("../db");
const { borrarImagenGuardada } = require("../utils/imagenes");
const ARTISTAS = require("./datos/artistas");

cloudinary.config({ secure: true });

const CARPETA_LOCAL = path.join(__dirname, "imagenes");
const forzar = process.argv.includes("--forzar");

const normalizar = (texto) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
// Nombre sin tildes ni símbolos, para armar el nombre de la imagen: "Noche Pop!" -> "noche-pop"
const slug = (texto) => normalizar(texto).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------- De dónde sale la imagen ----------

// Busca la foto de un artista en Deezer (API pública, sin clave) por su nombre
async function fotoDeDeezer(nombre) {
  const res = await fetch(
    `https://api.deezer.com/search/artist?q=${encodeURIComponent(nombre)}&limit=5`,
  );
  if (!res.ok) throw new Error(`Deezer respondió ${res.status}`);
  const { data = [] } = await res.json();

  const exacto = data.find((a) => normalizar(a.name) === normalizar(nombre));
  const elegido = exacto ?? data[0];
  if (!elegido) return null;

  const url = elegido.picture_xl || elegido.picture_big;
  // Cuando Deezer no tiene foto, devuelve una imagen vacía (su dirección lleva "artist//")
  if (!url || url.includes("/artist//")) return null;
  return { url, encontrado: elegido.name, exacto: Boolean(exacto) };
}

// Decide de dónde sale la imagen. Devuelve { ruta, nota } o { error }.
async function resolverOrigen(valor, nombreArtista) {
  if (valor === "deezer") {
    if (!nombreArtista) return { error: '"deezer" solo sirve para fotos de artistas' };
    const f = await fotoDeDeezer(nombreArtista);
    if (!f) return { error: "Deezer no tiene una foto de ese artista" };
    return {
      ruta: f.url,
      nota: f.exacto
        ? "desde Deezer"
        : `desde Deezer (¡OJO! se usó "${f.encontrado}": revisá que sea el artista correcto)`,
    };
  }
  if (/^https?:\/\//i.test(valor)) return { ruta: valor, nota: "desde una dirección" };

  const archivo = path.join(CARPETA_LOCAL, path.basename(valor));
  if (!fs.existsSync(archivo)) {
    return { error: `el archivo "${valor}" no está en backend/seed/imagenes/` };
  }
  return { ruta: archivo, nota: "desde un archivo" };
}

// ---------- Cloudinary ----------

// Si la imagen ya está en Cloudinary, devuelve sus datos; si no, null
async function existente(publicId) {
  try {
    const r = await cloudinary.api.resource(publicId);
    return { url: r.secure_url, publicId: r.public_id };
  } catch (error) {
    if ((error.error?.http_code ?? error.http_code) === 404) return null;
    throw error;
  }
}

async function subir(ruta, publicId, opciones) {
  const r = await cloudinary.uploader.upload(ruta, {
    public_id: publicId,
    overwrite: true,
    invalidate: true,
    resource_type: "image",
    ...opciones,
  });
  return { url: r.secure_url, publicId: r.public_id };
}

// ---------- Base de datos ----------

// Enlaza la imagen a un usuario o a un evento, y reemplaza la anterior (si era otra).
// Devuelve false si el usuario o el evento no existen.
async function vincular({ tabla, columna, valor }, subida, descripcion) {
  const { rows } = await pool.query(
    `SELECT t.id_imagen, i.url, i.public_id
       FROM ${tabla} t LEFT JOIN imagen i ON i.id_imagen = t.id_imagen
      WHERE t.${columna} = $1`,
    [valor],
  );
  const actual = rows[0];
  if (!actual) return false;

  if (actual.public_id === subida.publicId) {
    await pool.query("UPDATE imagen SET url = $1 WHERE id_imagen = $2", [subida.url, actual.id_imagen]);
    return true;
  }

  const { rows: nueva } = await pool.query(
    "INSERT INTO imagen (descripcion, url, public_id) VALUES ($1, $2, $3) RETURNING id_imagen",
    [descripcion.slice(0, 200), subida.url, subida.publicId],
  );
  await pool.query(`UPDATE ${tabla} SET id_imagen = $1 WHERE ${columna} = $2`, [
    nueva[0].id_imagen,
    valor,
  ]);

  if (actual.id_imagen) {
    await pool.query("DELETE FROM imagen WHERE id_imagen = $1", [actual.id_imagen]);
    await borrarImagenGuardada(actual);
  }
  return true;
}

// ---------- Carga ----------

const resumen = { subidas: 0, enlazadas: 0, faltan: 0, errores: 0 };
const creditos = [];

async function procesar({ etiqueta, valor, nombreArtista, publicId, opciones, destino, descripcion, credito }) {
  if (!valor) return;
  try {
    let subida = forzar ? null : await existente(publicId);
    const nueva = !subida;
    let detalle = "ya estaba en Cloudinary";

    if (nueva) {
      const origen = await resolverOrigen(valor, nombreArtista);
      if (origen.error) {
        console.warn(`! ${etiqueta}: ${origen.error}`);
        resumen.faltan++;
        return;
      }
      subida = await subir(origen.ruta, publicId, opciones);
      detalle = `subida ${origen.nota}`;
    }

    const enlazada = await vincular(destino, subida, descripcion);
    if (!enlazada) {
      console.warn(`! ${etiqueta}: no está en la base (¿corriste npm run seed:demo?)`);
      resumen.faltan++;
      return;
    }

    console.log(`${nueva ? "↑" : "✓"} ${etiqueta} (${detalle})`);
    nueva ? resumen.subidas++ : resumen.enlazadas++;

    const fuente = credito ?? (valor === "deezer" ? "Foto: Deezer" : null);
    if (fuente) creditos.push(`${etiqueta}: ${fuente}`);
  } catch (error) {
    console.error(`✗ ${etiqueta}: ${error.error?.message ?? error.message}`);
    resumen.errores++;
  }
}

async function main() {
  for (const a of ARTISTAS) {
    // Foto de perfil: cuadrada de 600 px, como las que se suben desde la página
    await procesar({
      etiqueta: `Artista ${a.usuario}`,
      valor: a.foto,
      nombreArtista: a.nombre,
      publicId: `livevibe/demo/artistas/${a.usuario}`,
      opciones: { transformation: [{ width: 600, height: 600, crop: "fill", gravity: "auto" }] },
      destino: { tabla: "usuario", columna: "nombre_usuario", valor: a.usuario },
      descripcion: `Foto de ${a.nombre}`,
      credito: a.credito,
    });

    for (const e of a.eventos ?? []) {
      if (!e.imagen) continue;
      const { rows } = await pool.query(
        "SELECT id_evento FROM evento WHERE nombre_artista = $1 AND nombre = $2 ORDER BY id_evento DESC LIMIT 1",
        [a.usuario, e.nombre],
      );
      if (!rows[0]) {
        console.warn(`! Evento "${e.nombre}": no está en la base (¿corriste npm run seed:demo?)`);
        resumen.faltan++;
        continue;
      }
      await procesar({
        etiqueta: `Evento "${e.nombre}"`,
        valor: e.imagen,
        nombreArtista: null,
        publicId: `livevibe/demo/eventos/${a.usuario}-${slug(e.nombre)}`,
        opciones: { transformation: [{ width: 1600, height: 1600, crop: "limit" }] },
        destino: { tabla: "evento", columna: "id_evento", valor: rows[0].id_evento },
        descripcion: `Portada de ${e.nombre}`,
        credito: e.credito,
      });
    }
  }

  console.log(
    `\nResumen: ${resumen.subidas} subidas, ${resumen.enlazadas} ya estaban en Cloudinary, ` +
      `${resumen.faltan} sin imagen, ${resumen.errores} con error.`,
  );
  if (creditos.length > 0) {
    console.log("\nCréditos de las imágenes (para las diapositivas):");
    creditos.forEach((c) => console.log(`  - ${c}`));
  }
}

main()
  .catch((error) => {
    console.error("No se pudieron cargar las imágenes:", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());