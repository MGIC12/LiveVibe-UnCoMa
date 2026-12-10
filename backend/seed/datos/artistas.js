// Artistas de la demostración y sus eventos. Es el único archivo que hay que editar para cambiar los datos.
//
//   usuario : nombre de la cuenta (3 a 30 caracteres)       foto : "deezer", una dirección (https://...) o un archivo
//   tipo    : "solista" o "banda"                           de backend/seed/imagenes/
//   Cada evento: "fecha" ("AAAA-MM-DD") para una fecha fija, o "dias" (desde hoy). cant = entradas, precio = valor.
//
// IMPORTANTE:
//   - Los eventos marcados "DEMO" son de relleno: reemplazalos por conciertos reales (con "fecha") si los verificás.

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
    integrantes: [
      { nombre: "Juan Pablo", apellido: "Isaza", instrumento: "Guitarra, piano y voz", nacionalidad: "Colombiana" },
      { nombre: "Juan Pablo", apellido: "Villamil", instrumento: "Banjo y voz", nacionalidad: "Colombiana" },
      { nombre: "Simón", apellido: "Vargas", instrumento: "Bajo y coros", nacionalidad: "Colombiana" },
      { nombre: "Martín", apellido: "Vargas", instrumento: "Percusión y coros", nacionalidad: "Colombiana" },
    ],
    eventos: [
      { nombre: "Morat - Ya Es Mañana Tour", ciudad: "Monterrey", pais: "México", lugar: "Arena Monterrey", fecha: "2026-12-02", cant: 15000, precio: 70000, gira: "Ya Es Mañana Tour" },
      { nombre: "Morat - YEM World Tour 2027 (Inglewood)", ciudad: "Inglewood", pais: "Estados Unidos", lugar: "Intuit Dome", fecha: "2027-02-26", hora: "20:00", cant: 18000, precio: 135000, gira: "YEM World Tour 2027" },
      { nombre: "Morat - YEM World Tour 2027 (Miami)", ciudad: "Miami", pais: "Estados Unidos", lugar: "Kaseya Center", fecha: "2027-03-20", hora: "20:00", cant: 18000, precio: 135000, gira: "YEM World Tour 2027" },
      { nombre: "Morat - YEM World Tour 2027 (Brooklyn)", ciudad: "Brooklyn", pais: "Estados Unidos", lugar: "Barclays Center", fecha: "2027-04-01", hora: "20:00", cant: 17000, precio: 135000, gira: "YEM World Tour 2027" },
      { nombre: "Morat - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-09-30", hora: "21:00", cant: 15000, precio: 70000, gira: "Ya Es Mañana Tour" },
      { nombre: "Morat - Movistar Arena (24/9)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-09-24", hora: "21:00", cant: 15000, precio: 70000, gira: "Ya Es Mañana Tour" },
      { nombre: "Morat - Movistar Arena (25/9)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-09-25", hora: "19:00", cant: 15000, precio: 70000, gira: "Ya Es Mañana Tour" },
      { nombre: "Morat - Movistar Arena (26/9)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-09-26", hora: "21:00", cant: 15000, precio: 70000, gira: "Ya Es Mañana Tour" },
      { nombre: "Morat - Movistar Arena (29/9)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-09-29", hora: "21:00", cant: 15000, precio: 70000, gira: "Ya Es Mañana Tour" },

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
      { nombre: "Ciro y Los Persas - Río Gallegos", ciudad: "Río Gallegos", lugar: "Predio del Boxing Club", fecha: "2026-12-18", cant: 4000, precio: 0 },
      { nombre: "Ciro y Los Persas - Mar del Plata", ciudad: "Mar del Plata", lugar: "Bendu Arena", fecha: "2027-01-23", hora: "21:00", cant: 8000, precio: 80000 },
      { nombre: "Ciro y Los Persas - Neuquén", ciudad: "Neuquén", lugar: "Estadio Ruca Che", fecha: "2026-11-13", hora: "21:00", cant: 8000, precio: 80000 },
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
      { nombre: "Paulo Londra - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-11-28", hora: "21:00", cant: 15000, precio: 55000 },
      { nombre: "Paulo Londra - Córdoba", ciudad: "Córdoba", lugar: "Quality Espacio", fecha: "2026-12-03", hora: "21:00", cant: 8000, precio: 55000 },
      { nombre: "Paulo Londra - Entre Cielos", ciudad: "Valencia", pais: "España", lugar: "Roig Arena", fecha: "2027-03-25", hora: "21:00", cant: 12000, precio: 90000 },
      { nombre: "Paulo Londra - Entre Cielos (Madrid)", ciudad: "Madrid", pais: "España", lugar: "Movistar Arena", fecha: "2027-03-21", hora: "20:30", cant: 15000, precio: 80000, gira: "Entre Cielos" },
      { nombre: "Paulo Londra - Entre Cielos (Quito)", ciudad: "Quito", pais: "Ecuador", lugar: "Estadio Olímpico Atahualpa", fecha: "2027-06-05", cant: 30000, precio: 45000, gira: "Entre Cielos" },
      { nombre: "Paulo Londra en el Kempes", ciudad: "Córdoba", lugar: "Estadio Mario Alberto Kempes", fecha: "2027-01-16", hora: "18:00", cant: 50000, precio: 90000, clasificacion: "ATP" },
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
      { nombre: "Tan Biónica - El Regreso (Rosario)", ciudad: "Rosario", lugar: "Estadio Newell's Old Boys", fecha: "2026-12-05", hora: "21:00", cant: 30000, precio: 60000, gira: "El Regreso Tour" },
      { nombre: "Tan Biónica - El Regreso (La Plata)", ciudad: "La Plata", lugar: "Estadio UNO", fecha: "2026-12-12", hora: "21:00", cant: 40000, precio: 60000, gira: "El Regreso Tour" },
      { nombre: "Tan Biónica - Cosquín Rock 2027", ciudad: "Santa María de Punilla", lugar: "Aeródromo de Santa María de Punilla", fecha: "2027-02-07", cant: 30000, precio: 304750 },
      { nombre: "Tan Biónica - Cosquín Rock Uruguay", ciudad: "Montevideo", pais: "Uruguay", lugar: "Rambla de Punta Carretas", fecha: "2027-04-10", cant: 20000, precio: 90000 },
      { nombre: "Tan Biónica en Movistar Arena (1ª fecha)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-11", hora: "21:00", cant: 15000, precio: 90000, gira: "El Regreso Tour", clasificacion: "ATP" },
      { nombre: "Tan Biónica en Movistar Arena (2ª fecha)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-12", hora: "21:00", cant: 15000, precio: 90000, gira: "El Regreso Tour", clasificacion: "ATP" },
      { nombre: "Tan Biónica en Movistar Arena (3ª fecha)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-04-24", hora: "21:00", cant: 15000, precio: 90000, gira: "El Regreso Tour", clasificacion: "ATP" },
      { nombre: "Tan Biónica en Movistar Arena (4ª fecha)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-04-25", hora: "21:00", cant: 15000, precio: 90000, gira: "El Regreso Tour", clasificacion: "ATP" },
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
      { nombre: "Silvestre Dangond - El Baile de Todos", ciudad: "Tampa", pais: "Estados Unidos", lugar: "Yuengling Center", fecha: "2026-12-06", cant: 8000, precio: 70000, gira: "El Baile de Todos" },
      { nombre: "Silvestre Dangond - Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2026-05-22", hora: "21:00", cant: 15000, precio: 70000, gira: "El Baile de Todos" },
      { nombre: "Silvestre Dangond - El Baile de Todos (Sugar Land)", ciudad: "Sugar Land", pais: "Estados Unidos", lugar: "Smart Financial Centre", fecha: "2026-12-11", hora: "20:00", cant: 6400, precio: 120000, gira: "El Baile de Todos" },
      { nombre: "Silvestre Dangond - Festival de Viña del Mar 2027", ciudad: "Viña del Mar", pais: "Chile", lugar: "Quinta Vergara", fecha: "2027-02-22", cant: 15000, precio: 100000 },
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
      { nombre: "Luis", apellido: "Angelero", nacionalidad: "Uruguaya" },
    ],
    eventos: [
      { nombre: "El Cuarteto de Nos - Así Soy Yo", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-05-22", hora: "21:00", cant: 15000, precio: 70000, gira: "Así Soy Yo" },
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
      { nombre: "Maná - Vivir Sin Aire Tour", ciudad: "Buenos Aires", lugar: "Estadio River Plate (Monumental)", fecha: "2026-12-10", hora: "21:00", cant: 60000, precio: 70000, gira: "Vivir Sin Aire Tour" },
      { nombre: "Maná - Vivir Sin Aire Tour (cierre)", ciudad: "Ciudad de México", pais: "México", lugar: "Estadio GNP Seguros", fecha: "2026-12-17", cant: 60000, precio: 70000, gira: "Vivir Sin Aire Tour" },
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

{
    usuario: "fonseca", nombre: "Fonseca", nacionalidad: "Colombiana", genero: "Pop latino", tipo: "solista",
    bio: "Cantautor colombiano, ganador de varios Latin Grammy. Presenta su álbum \"Antes Que El Tiempo Se Vaya\".",
    foto: "deezer",
    eventos: [
      // VERIFICAR hora: Bandsintown dice 20:30 y la página del Gran Rex 23:30
      { nombre: "Fonseca en el Teatro Gran Rex", ciudad: "Buenos Aires", lugar: "Teatro Gran Rex", fecha: "2027-03-06", hora: "20:30", cant: 3300, precio: 95000, gira: "Antes Que El Tiempo Se Vaya Tour", clasificacion: "ATP" },
    ],
  },
  {
    usuario: "karolg", nombre: "Karol G", nacionalidad: "Colombiana", genero: "Reggaetón", tipo: "solista",
    bio: "Cantante colombiana de reggaetón y música urbana. Llega a River con su gira Tropitour.",
    foto: "deezer",
    eventos: [
      { nombre: "Karol G en River Plate", ciudad: "Buenos Aires", lugar: "Estadio River Plate", fecha: "2027-02-05", hora: "21:00", cant: 70000, precio: 160000, gira: "Viajando Por El Mundo – Tropitour", clasificacion: "ATP" },
    ],
  },
  {
    usuario: "maluma", nombre: "Maluma", nacionalidad: "Colombiana", genero: "Reggaetón", tipo: "solista",
    bio: "Cantante y compositor colombiano de reggaetón y pop latino.",
    foto: "deezer",
    eventos: [
      { nombre: "Maluma en Movistar Arena (1ª fecha)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-19", hora: "21:00", cant: 15000, precio: 120000, clasificacion: "ATP" },
      { nombre: "Maluma en Movistar Arena (2ª fecha)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-20", hora: "21:00", cant: 15000, precio: 120000, clasificacion: "ATP" },
      { nombre: "Maluma en el Estadio de Instituto", ciudad: "Córdoba", lugar: "Estadio de Instituto", fecha: "2027-03-05", hora: "21:00", cant: 25000, precio: 110000, clasificacion: "ATP" },
    ],
  },
  {
    usuario: "trueno", nombre: "Trueno", nacionalidad: "Argentina", genero: "Hip hop", tipo: "solista",
    bio: "Rapero y cantante argentino nacido en La Boca. Presenta su cuarto álbum, TURR4ZO.",
    foto: "deezer",
    eventos: [
      // VERIFICAR fecha: Perfil dice 11/4; un sitio de reventa dice 19/4
      { nombre: "Trueno en Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-04-11", hora: "21:00", cant: 15000, precio: 85000, gira: "TURR4ZO World Tour", clasificacion: "ATP" },
    ],
  },
  {
    usuario: "reik", nombre: "Reik", nacionalidad: "Mexicana", genero: "Pop latino", tipo: "banda",
    bio: "Trío mexicano de pop latino. Repasa dos décadas de carrera.",
    foto: "deezer",
    integrantes: [
      { nombre: "Jesús", apellido: "Navarro", instrumento: "Voz", nacionalidad: "Mexicana" },
      { nombre: "Julio", apellido: "Ramírez", instrumento: "Guitarra y coros", nacionalidad: "Mexicana" },
      { nombre: "Bernardo", apellido: "Ochoa", instrumento: "Guitarra y coros", nacionalidad: "Mexicana" },
    ],
    eventos: [
      { nombre: "Reik en Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-14", hora: "21:00", cant: 15000, precio: 80000, clasificacion: "ATP" },
    ],
  },
  {
    usuario: "sinbandera", nombre: "Sin Bandera", nacionalidad: "Mexicana", genero: "Pop romántico", tipo: "banda",
    bio: "Dúo de pop romántico. Festeja 25 años de carrera con su álbum \"Escenas\".",
    foto: "deezer",
    integrantes: [
      { nombre: "Noel", apellido: "Schajris", instrumento: "Voz y piano", nacionalidad: "Argentina" },
      { nombre: "Leonel", apellido: "García", instrumento: "Voz y guitarra", nacionalidad: "Mexicana" },
    ],
    eventos: [
      { nombre: "Sin Bandera en Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-27", hora: "21:00", cant: 15000, precio: 85000, gira: "Escenas Tour", clasificacion: "ATP" },
    ],
  },
  {
    usuario: "laoreja", nombre: "La Oreja de Van Gogh", nacionalidad: "Española", genero: "Pop rock", tipo: "banda",
    bio: "Banda de pop rock de San Sebastián, una de las más escuchadas del pop en español.",
    foto: "deezer",
    // Sin integrantes a propósito: la formación cambió en los últimos años. VERIFICAR antes de cargarla.
    eventos: [
      { nombre: "La Oreja de Van Gogh en Movistar Arena (1ª noche)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-03-19", hora: "21:00", cant: 15000, precio: 90000, gira: "Tantas cosas que contar Tour 2027", clasificacion: "ATP" },
      { nombre: "La Oreja de Van Gogh en Movistar Arena (2ª noche)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-03-20", hora: "21:00", cant: 15000, precio: 90000, gira: "Tantas cosas que contar Tour 2027", clasificacion: "ATP" },
      { nombre: "La Oreja de Van Gogh en Movistar Arena (3ª noche)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-03-21", hora: "20:00", cant: 15000, precio: 90000, gira: "Tantas cosas que contar Tour 2027", clasificacion: "ATP" },
    ],
  },
  {
    usuario: "haash", nombre: "Ha*Ash", nacionalidad: "Mexicana", genero: "Pop", tipo: "banda",
    bio: "Dúo de hermanas, Ashley y Hanna, de pop y country pop latino.",
    foto: "deezer",
    integrantes: [
      { nombre: "Ashley", apellido: "Pérez", instrumento: "Voz y guitarra", nacionalidad: "Estadounidense" },
      { nombre: "Hanna", apellido: "Pérez", instrumento: "Voz y guitarra", nacionalidad: "Estadounidense" },
    ],
    eventos: [
      { nombre: "Ha*Ash en Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-03-17", hora: "21:00", cant: 15000, precio: 85000, gira: "No Me Hablen De Amor", clasificacion: "ATP" },
    ],
  },
  {
    usuario: "pitbull", nombre: "Pitbull", nacionalidad: "Estadounidense", genero: "Pop urbano", tipo: "solista",
    bio: "Rapero y productor estadounidense de ascendencia cubana, conocido como Mr. Worldwide.",
    foto: "deezer",
    eventos: [
      { nombre: "Pitbull en Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-13", hora: "21:00", cant: 15000, precio: 95000, clasificacion: "ATP" },
    ],
  },
  {
    usuario: "laurapausini", nombre: "Laura Pausini", nacionalidad: "Italiana", genero: "Pop", tipo: "solista",
    bio: "Cantante italiana de pop, ganadora de Grammy y Latin Grammy, con éxitos en italiano y en español.",
    foto: "deezer",
    eventos: [
      { nombre: "Laura Pausini en Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-02-17", hora: "21:00", cant: 15000, precio: 100000, clasificacion: "ATP" },
    ],
  },
  {
    usuario: "ricardomontaner", nombre: "Ricardo Montaner", nacionalidad: "Argentina", genero: "Pop romántico", tipo: "solista",
    bio: "Cantautor argentino-venezolano, referente de la balada romántica en español.",
    foto: "deezer",
    eventos: [
      { nombre: "Ricardo Montaner en Movistar Arena (1ª fecha)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-03-24", hora: "21:00", cant: 15000, precio: 90000, clasificacion: "ATP" },
      { nombre: "Ricardo Montaner en Movistar Arena (2ª fecha)", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-03-27", hora: "21:00", cant: 15000, precio: 90000, clasificacion: "ATP" },
    ],
  },
  {
    usuario: "louistomlinson", nombre: "Louis Tomlinson", nacionalidad: "Británica", genero: "Pop rock", tipo: "solista",
    bio: "Cantante y compositor británico, ex integrante de One Direction y hoy solista.",
    foto: "deezer",
    eventos: [
      { nombre: "Louis Tomlinson en Movistar Arena", ciudad: "Buenos Aires", lugar: "Movistar Arena", fecha: "2027-04-02", hora: "21:00", cant: 15000, precio: 95000, gira: "How Did We Get Here? World Tour", clasificacion: "ATP" },
    ],
  },
  {
    usuario: "foofighters", nombre: "Foo Fighters", nacionalidad: "Estadounidense", genero: "Rock alternativo", tipo: "banda",
    bio: "Banda de rock fundada por Dave Grohl en 1994.",
    foto: "deezer",
    // Sin integrantes a propósito: la formación cambió en los últimos años.
    eventos: [
      { nombre: "Foo Fighters en River Plate", ciudad: "Buenos Aires", lugar: "Estadio River Plate", fecha: "2027-02-25", hora: "21:00", cant: 70000, precio: 140000, gira: "Take Cover Tour", clasificacion: "ATP" },
    ],
  },
  {
    usuario: "u2oficial", nombre: "U2", nacionalidad: "Irlandesa", genero: "Rock", tipo: "banda",
    bio: "Banda irlandesa de rock formada en Dublín en 1976.",
    foto: "deezer",
    eventos: [
      // Las tres primeras noches figuran agotadas: stock chico para verlas casi sin entradas
      { nombre: "U2 en River Plate (1ª noche)", ciudad: "Buenos Aires", lugar: "Estadio River Plate", fecha: "2027-03-23", hora: "21:00", cant: 70000, precio: 180000, gira: "The Greatest Show On Earth World Tour", clasificacion: "ATP" },
      { nombre: "U2 en River Plate (2ª noche)", ciudad: "Buenos Aires", lugar: "Estadio River Plate", fecha: "2027-03-25", hora: "21:00", cant: 70000, precio: 180000, gira: "The Greatest Show On Earth World Tour", clasificacion: "ATP" },
      { nombre: "U2 en River Plate (3ª noche)", ciudad: "Buenos Aires", lugar: "Estadio River Plate", fecha: "2027-03-27", hora: "21:00", cant: 70000, precio: 180000, gira: "The Greatest Show On Earth World Tour", clasificacion: "ATP" },
      { nombre: "U2 en River Plate (4ª noche)", ciudad: "Buenos Aires", lugar: "Estadio River Plate", fecha: "2027-03-29", hora: "21:00", cant: 70000, precio: 180000, gira: "The Greatest Show On Earth World Tour", clasificacion: "ATP" },
    ],
  },
  {
    // Rauw Alejandro: no hay fecha confirmada en Argentina (revisado el 5/12/2026).
    // Se carga el perfil SIN eventos para que tenga merch y seguidores; no se inventa ninguna fecha.
    usuario: "rauwalejandro", nombre: "Rauw Alejandro", nacionalidad: "Puertorriqueña", genero: "Reggaetón", tipo: "solista",
    bio: "Cantante y productor puertorriqueño de reggaetón y R&B urbano.",
    foto: "deezer",
    eventos: [],
  },

];