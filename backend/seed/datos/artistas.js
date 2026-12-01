// Artistas de la demostración y sus eventos. Es el único archivo que hay que editar para cambiar los datos.
//
//   usuario : nombre de la cuenta (3 a 30 caracteres)       foto : "deezer", una dirección (https://...) o un archivo
//   tipo    : "solista" o "banda"                           de backend/seed/imagenes/
//   Cada evento: "fecha" ("AAAA-MM-DD") para una fecha fija, o "dias" (desde hoy). cant = entradas, precio = valor.
//
// IMPORTANTE:
//   - Los eventos marcados "DEMO" son de relleno: reemplazalos por conciertos reales (con "fecha") si los verificás.
//   - Los "// VERIFICAR" son datos que conviene confirmar (por ejemplo, en Wikipedia) antes de presentar.

module.exports = [
  {
    usuario: "donomar",
    nombre: "Don Omar",
    tipo: "solista",
    genero: "Reggaetón",
    nacionalidad: "Puertorriqueña",
    bio: "Cantante y compositor puertorriqueño de reggaetón, conocido como «El Rey». Autor de éxitos como «Danza Kuduro» y «Dale Don Dale».",
    foto: "deezer",
    eventos: [
      { nombre: "Don Omar - The Last King World Tour", ciudad: "Buenos Aires", lugar: "Estadio Vélez Sarsfield", fecha: "2027-10-23", cant: 45000, precio: 95000, gira: "The Last King World Tour" },
    ],
  },
  {
    usuario: "morat",
    nombre: "Morat",
    tipo: "banda",
    genero: "Pop",
    nacionalidad: "Colombiana",
    bio: "Banda colombiana de pop de Bogotá. Con canciones como «Besos en Guerra» y «Cómo te atreves» se convirtió en una de las más escuchadas de Latinoamérica.",
    foto: "deezer",
    // VERIFICAR: integrantes (agregar "instrumento" si querés)
    integrantes: [
      { nombre: "Juan Pablo", apellido: "Isaza", instrumento: "Guitarra, piano y voz", nacionalidad: "Colombiana" },
      { nombre: "Juan Pablo", apellido: "Villamil", instrumento: "Banjo y voz", nacionalidad: "Colombiana" },
      { nombre: "Simón", apellido: "Vargas", instrumento: "Bajo y coros", nacionalidad: "Colombiana" },
      { nombre: "Martín", apellido: "Vargas", instrumento: "Percusión y coros", nacionalidad: "Colombiana" },
    ],
        eventos: [
      // VERIFICAR el precio (no lo encontré)
      { nombre: "Morat - Ya Es Mañana Tour", ciudad: "Monterrey", pais: "México", lugar: "Arena Monterrey", fecha: "2026-12-02", cant: 15000, precio: 70000, gira: "Ya Es Mañana Tour" },
      // Opcional, como evento PASADO para el historial (los shows de Buenos Aires partían de $70.000):
      { nombre: "Morat - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-09-30", cant: 8000, precio: 70000, gira: "Ya Es Mañana Tour" },
            // Precios estimados desde USD 89. VERIFICAR
      { nombre: "Morat - YEM World Tour 2027 (Inglewood)", ciudad: "Inglewood", pais: "Estados Unidos", lugar: "Intuit Dome", fecha: "2027-02-26", hora: "20:00", cant: 18000, precio: 135000, gira: "YEM World Tour 2027" },
      { nombre: "Morat - YEM World Tour 2027 (Miami)", ciudad: "Miami", pais: "Estados Unidos", lugar: "Kaseya Center", fecha: "2027-03-20", hora: "20:00", cant: 18000, precio: 135000, gira: "YEM World Tour 2027" },
      { nombre: "Morat - YEM World Tour 2027 (Brooklyn)", ciudad: "Brooklyn", pais: "Estados Unidos", lugar: "Barclays Center", fecha: "2027-04-01", hora: "20:00", cant: 17000, precio: 135000, gira: "YEM World Tour 2027" },
      // Opcional, PASADO real en Argentina (entradas desde $70.000):
      // { nombre: "Morat - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-09-30", hora: "21:00", cant: 15000, precio: 70000, gira: "Ya Es Mañana Tour" },

    ],
  },
  {
    usuario: "airbag",
    nombre: "Airbag",
    tipo: "banda",
    genero: "Rock",
    nacionalidad: "Argentina",
    bio: "Banda argentina de rock formada en 1999 por los hermanos Sardelli, oriundos de Don Torcuato, provincia de Buenos Aires.",    foto: "deezer", // OJO: hay otra banda "Airbag" (noruega). Si sale la equivocada, ver más abajo.
    integrantes: [
      { nombre: "Patricio", apellido: "Sardelli", instrumento: "Voz, guitarra y teclados", nacionalidad: "Argentina" },
      { nombre: "Gastón", apellido: "Sardelli", instrumento: "Bajo y coros", nacionalidad: "Argentina" },
      { nombre: "Guido", apellido: "Sardelli", instrumento: "Batería, guitarra rítmica y voz", nacionalidad: "Argentina" },
    ],
    eventos: [
      // VERIFICAR el precio en All Access (no estaba publicado)
      { nombre: "Airbag - El Club de la Pelea", ciudad: "Buenos Aires", lugar: "Estadio River Plate (Monumental)", fecha: "2026-12-11", cant: 60000, precio: 90000, gira: "El Club de la Pelea" },
    ],
  },
  {
    usuario: "ciroylospersas",
    nombre: "Ciro y los Persas",
    tipo: "banda",
    genero: "Rock",
    nacionalidad: "Argentina",
    bio: "Banda argentina de rock liderada por Andrés Ciro Martínez, voz de Los Piojos.",
    foto: "deezer",
    integrantes: [
      { nombre: "Andrés Ciro", apellido: "Martínez", instrumento: "Voz, armónica y guitarra", nacionalidad: "Argentina" },
      { nombre: "Juan Manuel", apellido: "Gigena Ábalos", instrumento: "Guitarra" },
      { nombre: "João Marcos", apellido: "Cezar Bastos", instrumento: "Bajo" },
    ],
    eventos: [
      { nombre: "Ciro y Los Persas - Mendoza", ciudad: "Mendoza", lugar: "Arena Maipú", fecha: "2026-12-12", hora: "21:00", cant: 6000, precio: 80000 },
      { nombre: "Ciro y Los Persas - Comodoro Rivadavia", ciudad: "Comodoro Rivadavia", lugar: "Predio Ferial", fecha: "2026-12-16", hora: "21:00", cant: 5000, precio: 80000 },
      // VERIFICAR: una sola fuente dice que es libre y gratuito
      { nombre: "Ciro y Los Persas - Río Gallegos", ciudad: "Río Gallegos", lugar: "Predio del Boxing Club", fecha: "2026-12-18", cant: 4000, precio: 0 },
      // VERIFICAR el precio (no lo encontré)
      { nombre: "Ciro y Los Persas - Mar del Plata", ciudad: "Mar del Plata", lugar: "Bendu Arena", fecha: "2027-01-23", hora: "21:00", cant: 8000, precio: 80000 },
      // Opcional, como evento PASADO de tu ciudad:
      { nombre: "Ciro y Los Persas - Neuquén", ciudad: "Neuquén", lugar: "Estadio Ruca Che", fecha: "2026-11-13", hora: "21:00", cant: 8000, precio: 80000 },
            // VERIFICAR el precio: el mínimo del festival ($304.750) podría ser el abono
      { nombre: "Ciro y Los Persas - Cosquín Rock 2027", ciudad: "Santa María de Punilla", lugar: "Aeródromo de Santa María de Punilla", fecha: "2027-02-06", cant: 30000, precio: 304750 },
      { nombre: "Ciro y Los Persas - Cosquín Rock Uruguay", ciudad: "Montevideo", pais: "Uruguay", lugar: "Rambla de Punta Carretas", fecha: "2027-04-10", cant: 20000, precio: 90000 },
    ],
  },
  {
    usuario: "chano",
    nombre: "Chano",
    tipo: "solista",
    genero: "Pop rock",
    nacionalidad: "Argentina",
    bio: "Cantautor argentino, voz de Tan Biónica, con una carrera solista en paralelo.",    foto: "deezer", // Deezer puede tenerlo como "Chano!": si avisa OJO, revisá que sea el correcto
    eventos: [],
  },
  {
    usuario: "paulolondra",
    nombre: "Paulo Londra",
    tipo: "solista",
    genero: "Trap",
    nacionalidad: "Argentina",
    bio: "Cantante y compositor argentino nacido en Córdoba, referente del trap y el pop urbano. Conocido por «Adán y Eva» y «Tal Vez».",
    foto: "deezer",
    eventos: [
      // cant 15000: la asistencia que figura en su show del Movistar Arena de 2025
      { nombre: "Paulo Londra - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-11-28", hora: "21:00", cant: 15000, precio: 55000 },
      // VERIFICAR el precio (no lo encontré)
      { nombre: "Paulo Londra - Córdoba", ciudad: "Córdoba", lugar: "Quality Espacio", fecha: "2026-12-03", hora: "21:00", cant: 8000, precio: 55000 },
      // Opcional (España). VERIFICAR ciudad y precio
      { nombre: "Paulo Londra - Entre Cielos", ciudad: "Valencia", pais: "España", lugar: "Roig Arena", fecha: "2027-03-25", hora: "21:00", cant: 12000, precio: 90000 },
      // Precios estimados. VERIFICAR
      { nombre: "Paulo Londra - Entre Cielos (Madrid)", ciudad: "Madrid", pais: "España", lugar: "Movistar Arena", fecha: "2027-03-21", hora: "20:30", cant: 15000, precio: 80000, gira: "Entre Cielos" },
      { nombre: "Paulo Londra - Entre Cielos (Valencia)", ciudad: "Valencia", pais: "España", lugar: "Roig Arena", fecha: "2027-03-25", hora: "21:00", cant: 15000, precio: 80000, gira: "Entre Cielos" },
      { nombre: "Paulo Londra - Entre Cielos (Quito)", ciudad: "Quito", pais: "Ecuador", lugar: "Estadio Olímpico Atahualpa", fecha: "2027-06-05", cant: 30000, precio: 45000, gira: "Entre Cielos" },
      // Opcional, PASADO real en Argentina (entradas desde $55.000):
      { nombre: "Paulo Londra - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-11-28", hora: "21:00", cant: 15000, precio: 55000 },

    ],
  },
  {
    usuario: "tanbionica",
    nombre: "Tan Biónica",
    tipo: "banda",
    genero: "Pop rock",
    nacionalidad: "Argentina",
    bio: "Banda argentina de pop rock formada en Buenos Aires en 2002. Volvió a los escenarios en 2023 y anunció un álbum nuevo en 2025.",      foto: "deezer",
    integrantes: [
      { nombre: 'Santiago "Chano"', apellido: "Moreno Charpentier", instrumento: "Voz", nacionalidad: "Argentina" },
      { nombre: 'Gonzalo "Bambi"', apellido: "Moreno Charpentier", instrumento: "Bajo y coros", nacionalidad: "Argentina" },
      { nombre: 'Sebastián "Seby"', apellido: "Seoane", instrumento: "Guitarra", nacionalidad: "Argentina" },
      { nombre: 'Diego "Diega"', apellido: "Lichtenstein", instrumento: "Batería", nacionalidad: "Argentina" },
    ],
    eventos: [
      // VERIFICAR los precios (no los encontré)
      { nombre: "Tan Biónica - El Regreso (Rosario)", ciudad: "Rosario", lugar: "Estadio Newell's Old Boys", fecha: "2026-12-05", hora: "21:00", cant: 30000, precio: 60000, gira: "El Regreso Tour" },
      // cant 40000: lo que dice la nota ("más de 40 mil personas")
      { nombre: "Tan Biónica - El Regreso (La Plata)", ciudad: "La Plata", lugar: "Estadio UNO", fecha: "2026-12-12", hora: "21:00", cant: 40000, precio: 60000, gira: "El Regreso Tour" },
      { nombre: "Tan Biónica - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-11", cant: 15000, precio: 60000, gira: "El Regreso Tour" },
      { nombre: "Tan Biónica - Cosquín Rock 2027", ciudad: "Santa María de Punilla", lugar: "Aeródromo de Santa María de Punilla", fecha: "2027-02-07", cant: 30000, precio: 304750 },
      { nombre: "Tan Biónica - Cosquín Rock Uruguay", ciudad: "Montevideo", pais: "Uruguay", lugar: "Rambla de Punta Carretas", fecha: "2027-04-10", cant: 20000, precio: 90000 },
    ],
  },
  {
    usuario: "silvestredangond",
    nombre: "Silvestre Dangond",
    tipo: "solista",
    genero: "Vallenato",
    nacionalidad: "Colombiana",
    bio: "Cantante colombiano de vallenato, una de las figuras actuales del género.",
    foto: "deezer",
    eventos: [
      // VERIFICAR el precio
      { nombre: "Silvestre Dangond - El Baile de Todos", ciudad: "Tampa", pais: "Estados Unidos", lugar: "Yuengling Center", fecha: "2026-12-06", cant: 8000, precio: 70000, gira: "El Baile de Todos" },
      // Opcional, como evento PASADO para el historial (entradas desde $70.000):
      { nombre: "Silvestre Dangond - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-05-22", hora: "21:00", cant: 15000, precio: 70000, gira: "El Baile de Todos" },
         // VERIFICAR los precios (no los encontré)
      { nombre: "Silvestre Dangond - El Baile de Todos (Sugar Land)", ciudad: "Sugar Land", pais: "Estados Unidos", lugar: "Smart Financial Centre", fecha: "2026-12-11", hora: "20:00", cant: 6400, precio: 120000, gira: "El Baile de Todos" },
      { nombre: "Silvestre Dangond - Festival de Viña del Mar 2027", ciudad: "Viña del Mar", pais: "Chile", lugar: "Quinta Vergara", fecha: "2027-02-22", cant: 15000, precio: 100000 },
      // Opcional, PASADO real en Argentina (entradas desde $70.000):
      { nombre: "Silvestre Dangond - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-05-22", hora: "21:00", cant: 15000, precio: 70000, gira: "El Baile de Todos" },
    ],
  },
  {
    usuario: "quevedo",
    nombre: "Quevedo",
    tipo: "solista",
    genero: "Trap",
    nacionalidad: "Española",
    bio: "Cantante y rapero español nacido en las Islas Canarias. Alcanzó fama mundial con la «Bzrp Music Sessions, Vol. 52».",
    foto: "deezer",
    eventos: [
      // VERIFICAR el precio
      { nombre: "Quevedo - Madrid", ciudad: "Madrid", pais: "España", lugar: "Movistar Arena", fecha: "2027-04-11", hora: "18:30", cant: 15000, precio: 80000 },
    ],
  },
  {
    usuario: "duki",
    nombre: "Duki",
    tipo: "solista",
    genero: "Trap",
    nacionalidad: "Argentina",
    bio: "Artista argentino de trap, uno de los máximos referentes del género en Latinoamérica.",
    foto: "deezer",
    eventos: [
      // Opcional, como evento PASADO para el historial:
      { nombre: "Duki - Ameri World Tour", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2025-12-17", cant: 15000, precio: 70000, gira: "Ameri World Tour" },
    ],
  },
  {
    usuario: "elcuartetodenos",
    nombre: "El Cuarteto de Nos",
    tipo: "banda",
    genero: "Rock",
    nacionalidad: "Uruguaya",
    bio: "Banda uruguaya de rock de Montevideo, famosa por sus letras irónicas y humorísticas. Autora de «Yendo a la casa de Damián» e «Invierno del 92».",
    foto: "deezer",
    integrantes: [
      { nombre: "Roberto", apellido: "Musso", instrumento: "Guitarra y voz", nacionalidad: "Uruguaya" },
      { nombre: 'Álvaro "Alvin"', apellido: "Pintos", instrumento: "Batería", nacionalidad: "Uruguaya" },
      { nombre: 'Gustavo "Topo"', apellido: "Antuña", instrumento: "Guitarra", nacionalidad: "Uruguaya" },
      { nombre: "Santiago", apellido: "Marrero", instrumento: "Teclados", nacionalidad: "Uruguaya" },
      // VERIFICAR: no encontré qué instrumento toca Luis Angelero (probablemente el bajo)
      { nombre: "Luis", apellido: "Angelero", nacionalidad: "Uruguaya" },
    ],
    eventos: [
      // VERIFICAR el precio (no lo vi publicado)
      { nombre: "El Cuarteto de Nos - Así Soy Yo", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-05-22", hora: "21:00", cant: 15000, precio: 70000, gira: "Así Soy Yo" },
      // VERIFICAR el lugar (las fuentes no coinciden) y el precio
      { nombre: "El Cuarteto de Nos - Montevideo", ciudad: "Montevideo", pais: "Uruguay", lugar: "Punta Carretas Promenade", fecha: "2026-12-19", cant: 10000, precio: 60000, gira: "Así Soy Yo" },
    ],
  },
    {
    usuario: "mana_demo",
    nombre: "Maná",
    tipo: "banda",
    genero: "Pop rock",
    nacionalidad: "Mexicana",
    bio: "Banda mexicana de rock y pop latino de Guadalajara, Jalisco, con más de 40 millones de discos vendidos. Celebra sus 40 años de trayectoria con el Vivir Sin Aire Tour.",
    foto: "deezer",
    integrantes: [
      { nombre: "Fher", apellido: "Olvera", instrumento: "Voz, guitarra y armónica", nacionalidad: "Mexicana", nac: "1959-12-08" },
      { nombre: "Alex", apellido: "González", instrumento: "Batería y coros" },
      { nombre: "Sergio", apellido: "Vallín", instrumento: "Guitarra", nacionalidad: "Mexicana" },
      { nombre: "Juan", apellido: "Calleros", instrumento: "Bajo" },
    ],
    eventos: [
      // VERIFICAR el horario (21:00 según dos fuentes; otras dicen 19:00 o 20:00)
      { nombre: "Maná - Vivir Sin Aire Tour", ciudad: "Buenos Aires", lugar: "Estadio River Plate (Monumental)", fecha: "2026-12-10", hora: "21:00", cant: 60000, precio: 70000, gira: "Vivir Sin Aire Tour" },
      // Opcional (México, cierre de la gira):
      // { nombre: "Maná - Vivir Sin Aire Tour (cierre)", ciudad: "Ciudad de México", pais: "México", lugar: "Estadio GNP Seguros", fecha: "2026-12-17", cant: 60000, precio: 70000, gira: "Vivir Sin Aire Tour" },
    ],
  },
  {
    usuario: "angelatorres_demo",
    nombre: "Ángela Torres",
    tipo: "solista",
    genero: "Pop",
    nacionalidad: "Argentina",
    bio: "Actriz y cantante argentina nacida en Avellaneda. Su propuesta mezcla pop, electrónica y baladas con influencias teatrales. En diciembre de 2026 hace sus primeros Movistar Arena.",
    foto: "deezer",
    eventos: [
      { nombre: "Ángela Torres - No Me Olvides (8/12)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-12-08", hora: "21:00", cant: 15000, precio: 35000, gira: "No Me Olvides" },
      // La función del 9/12 figura como agotada ("agotado: true" solo hace efecto con el cambio opcional de abajo)
      { nombre: "Ángela Torres - No Me Olvides (9/12)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-12-09", hora: "21:00", cant: 15000, precio: 35000, gira: "No Me Olvides", agotado: true },
      { nombre: "Ángela Torres - Cosquín Rock Uruguay", ciudad: "Montevideo", pais: "Uruguay", lugar: "Rambla de Punta Carretas", fecha: "2027-04-10", cant: 20000, precio: 90000 },
    ],
  },
];