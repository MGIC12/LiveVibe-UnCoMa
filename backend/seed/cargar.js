// Carga los artistas y eventos de la demostración (backend/seed/datos/artistas.js).
//
//   docker compose exec backend npm run seed:demo -- --agregar --simular -> muestra qué agregaría, sin escribir nada
//   docker compose exec backend npm run seed:demo -- --agregar           -> AGREGA lo que falta (artistas y eventos nuevos), sin borrar nada
//   docker compose exec backend npm run seed:demo                        -> RECARGA: borra las cuentas de demostración y las vuelve a crear
//   docker compose exec backend npm run seed:demo -- --limpiar           -> borra solo la demostración
//
// OJO: recargar y limpiar borran también todo lo que cuelga de esas cuentas (reservas, publicaciones...).
// Si hay reservas o publicaciones de por medio, se frenan salvo que sumes --forzar.
//
// Las cuentas de demostración terminan en @demo.livevibe y comparten la contraseña Demo1234.
// Las demás cuentas (con otro email) no se tocan.

const bcrypt = require("bcryptjs");
const pool = require("../db");
const { initDb } = pool;
const ARTISTAS = require("./datos/artistas");

const CONTRASENIA = "Demo1234";
const DOMINIO = "@demo.livevibe";

const soloLimpiar = process.argv.includes("--limpiar");
const agregar = process.argv.includes("--agregar");
const simular = process.argv.includes("--simular");
const forzar = process.argv.includes("--forzar");

// ---------- Fechas ----------

// Fecha de hoy en Argentina (AAAA-MM-DD) y fechas relativas a hoy
const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
function enDias(n) {
  const d = new Date(`${hoy}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const hace = (horas) => new Date(Date.now() - horas * 3600 * 1000);
const fechaDe = (e) => e.fecha ?? enDias(e.dias);

function esFechaValida(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const d = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha;
}

// ---------- Revisión del archivo de datos ----------

function validar() {
  const errores = [];
  const avisos = [];
  const usuarios = new Set();

  ARTISTAS.forEach((a, n) => {
    const quien = a.usuario || `artista #${n + 1}`;
    if (!/^.{3,30}$/.test(a.usuario ?? "")) errores.push(`${quien}: el usuario tiene que tener entre 3 y 30 caracteres`);
    if (usuarios.has(a.usuario)) errores.push(`${quien}: el usuario está repetido`);
    usuarios.add(a.usuario);
    if (!a.nombre) errores.push(`${quien}: falta el nombre artístico`);
    if (!["solista", "banda"].includes(a.tipo)) errores.push(`${quien}: "tipo" tiene que ser "solista" o "banda"`);
    if (a.tipo === "solista" && (a.integrantes ?? []).length > 0) errores.push(`${quien}: un solista no puede tener integrantes`);
    if (a.tipo === "banda" && (a.integrantes ?? []).length < 2) avisos.push(`${quien}: es una banda con menos de 2 integrantes`);

    const nombres = new Set();
    for (const e of a.eventos ?? []) {
      const que = `${quien} / ${e.nombre || "evento sin nombre"}`;
      if (!e.nombre || !e.ciudad || !e.lugar) errores.push(`${que}: faltan nombre, ciudad o lugar`);
      if (nombres.has(e.nombre)) errores.push(`${que}: el nombre está repetido dentro del mismo artista`);
      nombres.add(e.nombre);

      const fechaOk = e.fecha !== undefined ? esFechaValida(e.fecha) : Number.isInteger(e.dias);
      if (!fechaOk) errores.push(`${que}: tiene que llevar "fecha" (AAAA-MM-DD) o "dias" (un número entero)`);
      else if (e.fecha && e.fecha < hoy) avisos.push(`${que}: la fecha ya pasó, no se va a ver en el catálogo`);

      if (!Number.isInteger(e.cant) || e.cant < 1) errores.push(`${que}: "cant" tiene que ser un entero mayor a 0`);
      if (typeof e.precio !== "number" || e.precio < 0) errores.push(`${que}: "precio" tiene que ser un número`);
    }
  });

  avisos.forEach((m) => console.warn(`! ${m}`));
  if (errores.length > 0) {
    errores.forEach((m) => console.error(`✗ ${m}`));
    throw new Error(`Hay ${errores.length} error(es) en seed/datos/artistas.js`);
  }
}

// ---------- Piezas de la carga (las usan la recarga y --agregar) ----------

// Crea un evento con su entrada "General" (tiene el precio y todo el stock: las reservas lo van descontando)
async function insertarEvento(client, a, e) {
  const { rows } = await client.query(
    `INSERT INTO evento (nombre, genero, ciudad, pais, lugar, fecha, hora_apertura,
                         cant_entradas, clasificacion, gira, nombre_artista, estado)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING id_evento`,
    [
      e.nombre, e.genero ?? a.genero ?? null, e.ciudad, e.pais ?? "Argentina", e.lugar,
      fechaDe(e), e.hora ?? null, e.cant, e.clasificacion ?? null, e.gira ?? null,
      a.usuario, e.estado ?? "activo",
    ],
  );
  await client.query(
    "INSERT INTO entrada (id_evento, tipo_acceso, precio, stock) VALUES ($1, 'General', $2, $3)",
    [rows[0].id_evento, e.precio, e.cant],
  );
}

// Crea la cuenta del artista con sus integrantes y todos sus eventos. Devuelve cuántos integrantes y eventos creó.
async function crearArtista(client, a, n, hash) {
  await client.query(
    `INSERT INTO usuario (nombre_usuario, email, contrasenia_hash, fecha_alta, biografia, rol)
     VALUES ($1, $2, $3, $4, $5, 'artista')`,
    [a.usuario, `${a.usuario}${DOMINIO}`, hash, hace((ARTISTAS.length - n) * 24 + 48), a.bio ?? null],
  );
  await client.query(
    `INSERT INTO artista (nombre_usuario, nombre_artistico, nacionalidad, genero, tipo_artista)
     VALUES ($1, $2, $3, $4, $5)`,
    [a.usuario, a.nombre, a.nacionalidad ?? null, a.genero ?? null, a.tipo],
  );

  for (const i of a.integrantes ?? []) {
    await client.query(
      `INSERT INTO integrante (nombre_usuario, nombre, apellido, instrumento, fecha_nac, nacionalidad)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [a.usuario, i.nombre, i.apellido, i.instrumento ?? null, i.nac ?? null, i.nacionalidad ?? null],
    );
  }
  for (const e of a.eventos ?? []) await insertarEvento(client, a, e);

  return { integrantes: (a.integrantes ?? []).length, eventos: (a.eventos ?? []).length };
}

// ---------- Limpieza ----------

// Frena si borrar la demostración se llevaría reservas o publicaciones cargadas a mano
async function frenarSiHayDatos(client) {
  const { rows } = await client.query(
    `WITH demo AS (SELECT nombre_usuario FROM usuario WHERE email LIKE $1)
     SELECT
       (SELECT count(*) FROM reserva r JOIN evento e ON e.id_evento = r.id_evento
         WHERE e.nombre_artista IN (SELECT nombre_usuario FROM demo)) AS reservas,
       (SELECT count(*) FROM publicacion
         WHERE nombre_autor IN (SELECT nombre_usuario FROM demo)) AS publicaciones`,
    [`%${DOMINIO}`],
  );
  const reservas = Number(rows[0].reservas);
  const publicaciones = Number(rows[0].publicaciones);
  if (reservas + publicaciones > 0) {
    throw new Error(
      `Esto borraría ${reservas} reserva(s) y ${publicaciones} publicación(es) de las cuentas de demostración. ` +
        "Si solo querés sumar eventos o artistas, usá --agregar. Si igual querés borrar todo, sumá --forzar.",
    );
  }
}

// Borra las cuentas de demostración y todo lo que cuelga de ellas (eventos, entradas, reservas...).
// "usuarios" son los nombres que va a crear la carga: si alguno ya existe y NO es de demostración, se frena.
async function limpiarDemo(client, usuarios) {
  const { rows: choques } = await client.query(
    "SELECT nombre_usuario FROM usuario WHERE nombre_usuario = ANY($1) AND email NOT LIKE $2",
    [usuarios, `%${DOMINIO}`],
  );
  if (choques.length > 0) {
    throw new Error(
      `Estos usuarios ya existen y no son de demostración: ${choques.map((c) => c.nombre_usuario).join(", ")}. ` +
        "Cambiales el nombre en el archivo de datos.",
    );
  }

  // Las imágenes que usa la demostración se anotan ANTES de borrar las cuentas
  const { rows: imagenes } = await client.query(
    `WITH demo AS (SELECT nombre_usuario FROM usuario WHERE email LIKE $1)
     SELECT id_imagen FROM usuario WHERE nombre_usuario IN (SELECT nombre_usuario FROM demo) AND id_imagen IS NOT NULL
     UNION SELECT id_imagen FROM evento WHERE nombre_artista IN (SELECT nombre_usuario FROM demo) AND id_imagen IS NOT NULL
     UNION SELECT id_imagen FROM articulo WHERE nombre_artista IN (SELECT nombre_usuario FROM demo) AND id_imagen IS NOT NULL
     UNION SELECT id_imagen FROM publicacion WHERE nombre_autor IN (SELECT nombre_usuario FROM demo) AND id_imagen IS NOT NULL`,
    [`%${DOMINIO}`],
  );

  const r = await client.query("DELETE FROM usuario WHERE email LIKE $1", [`%${DOMINIO}`]);

  // Las filas de imagen quedarían sin dueño. El archivo en Cloudinary no se borra: el script
  // de imágenes lo vuelve a enlazar sin tener que subirlo de nuevo.
  if (imagenes.length > 0) {
    await client.query("DELETE FROM imagen WHERE id_imagen = ANY($1::int[])", [
      imagenes.map((i) => i.id_imagen),
    ]);
  }
  return r.rowCount;
}

// ---------- --agregar: suma lo que falta sin borrar nada ----------

async function agregarLoQueFalta(client, hash) {
  let artistasNuevos = 0;
  let eventosNuevos = 0;
  let yaEstaban = 0;

  for (const [n, a] of ARTISTAS.entries()) {
    const { rows: cuenta } = await client.query(
      "SELECT email FROM usuario WHERE nombre_usuario = $1",
      [a.usuario],
    );

    if (cuenta.length === 0) {
      const { integrantes, eventos } = await crearArtista(client, a, n, hash);
      artistasNuevos++;
      eventosNuevos += eventos;
      console.log(`+ Artista ${a.usuario}: ${integrantes} integrantes y ${eventos} eventos`);
      continue;
    }
    if (cuenta[0].email !== `${a.usuario}${DOMINIO}`) {
      throw new Error(
        `"${a.usuario}" ya existe y no es de demostración. Cambiale el nombre en el archivo de datos.`,
      );
    }

    // La cuenta ya existe: solo se agregan los eventos que no tiene (se comparan por nombre)
    for (const e of a.eventos ?? []) {
      const { rows: existe } = await client.query(
        "SELECT 1 FROM evento WHERE nombre_artista = $1 AND nombre = $2",
        [a.usuario, e.nombre],
      );
      if (existe.length > 0) {
        yaEstaban++;
        continue;
      }
      await insertarEvento(client, a, e);
      eventosNuevos++;
      console.log(`+ ${a.usuario}: ${e.nombre} (${fechaDe(e)})`);
    }
  }

  console.log(`\nResumen: ${artistasNuevos} artistas nuevos, ${eventosNuevos} eventos agregados, ${yaEstaban} ya estaban.`);
  if (artistasNuevos > 0) console.log("Si agregaste artistas, corré después: npm run seed:imagenes");
}

// ---------- Carga ----------

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Este script es solo para desarrollo: no se ejecuta en producción.");
  }
  if (agregar && soloLimpiar) throw new Error("--agregar y --limpiar no se pueden usar juntos.");
  if (simular && !agregar) throw new Error("--simular solo sirve junto con --agregar.");

  if (!soloLimpiar) validar();

  await initDb(); // por si las tablas todavía no existen
  const hash = await bcrypt.hash(CONTRASENIA, 10);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // --agregar: suma sin borrar. Con --simular se muestra y se deshace
    if (agregar) {
      await agregarLoQueFalta(client, hash);
      await client.query(simular ? "ROLLBACK" : "COMMIT");
      if (simular) console.log("(Simulación: no se escribió nada. Corré el comando sin --simular para agregarlos.)");
      return;
    }

    // Recargar o limpiar: borra la demostración (y todo lo que cuelga de ella)
    if (!forzar) await frenarSiHayDatos(client);
    const borradas = await limpiarDemo(client, soloLimpiar ? [] : ARTISTAS.map((a) => a.usuario));
    if (borradas > 0) console.log(`Se borraron ${borradas} cuentas de demostración anteriores.`);

    if (soloLimpiar) {
      await client.query("COMMIT");
      console.log("Listo: la demostración se borró.");
      return;
    }

    let totalEventos = 0;
    let totalIntegrantes = 0;
    for (const [n, a] of ARTISTAS.entries()) {
      const { integrantes, eventos } = await crearArtista(client, a, n, hash);
      totalIntegrantes += integrantes;
      totalEventos += eventos;
    }

    await client.query("COMMIT");

    console.log("Listo: demostración cargada.");
    console.log(`  ${ARTISTAS.length} artistas, ${totalIntegrantes} integrantes y ${totalEventos} eventos.`);
    console.log(`\nContraseña de todas las cuentas: ${CONTRASENIA}`);
    console.log(`Artistas: ${ARTISTAS.map((a) => a.usuario).join(", ")}`);
    console.log("\nSiguiente paso (fotos): npm run seed:imagenes");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

main()
  .catch((error) => {
    console.error("No se pudo cargar la demostración:", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());