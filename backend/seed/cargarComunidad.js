// Carga la "vida" de la demostración: 10 fans, a quién siguen, publicaciones,
// "me gusta", comentarios (con respuestas), reservas de entradas y merch de cada artista.
// Las reservas descuentan el stock de entradas del evento, como si se hicieran desde la página.
// Correlo DESPUÉS de cargar los artistas y eventos (seed:demo), porque las reservas buscan esos eventos.
//
//   docker compose exec backend node seed/cargarComunidad.js --simular   (prueba: no guarda nada)
//   docker compose exec backend node seed/cargarComunidad.js             (carga de verdad)
//
// Es seguro repetirlo: no duplica fans, publicaciones, comentarios ni artículos.
// Solo suma. Si un artista no existe en la base, se saltea su merch y el seguimiento.
// Las cuentas se llaman <usuario>@demo.livevibe y la contraseña es Demo1234.
const bcrypt = require("bcryptjs");
const pool = require("../db");

const DOMINIO = "@demo.livevibe";
const CONTRASENIA = "Demo1234";
const simular = process.argv.includes("--simular");

const hace = (horas) => new Date(Date.now() - horas * 3600 * 1000);

// ---------------------------------------------------------------- FANS
// sigue: artistas que sigue. novedades: de esos, de cuáles quiere avisos de eventos nuevos.
const FANS = [
  { usuario: "lauu_recitales", nac: "2001-04-12", cancion: "Mil días - Tan Biónica",
    bio: "Vivo de recital en recital. Este verano: Cosquín Rock y el Movistar Arena.",
    sigue: ["tanbionica", "airbag", "ciroylospersas", "trueno"], novedades: ["tanbionica", "airbag"] },
  { usuario: "nacho_en_el_pogo", nac: "1998-09-03", cancion: "Arruinarse - Airbag",
    bio: "Rock nacional y cancha. Si hay pogo, estoy.",
    sigue: ["airbag", "ciroylospersas", "elcuartetodenos", "foofighters"], novedades: ["airbag"] },
  { usuario: "mica.cosquin", nac: "2003-01-25", cancion: "Besos en Guerra - Morat",
    bio: "Folk pop, guitarras y mucho Morat. Estudiante de diseño.",
    sigue: ["morat", "fonseca", "reik", "haash"], novedades: ["morat", "fonseca"] },
  { usuario: "tomi_vinilo", nac: "1995-06-18", cancion: "With or Without You - U2",
    bio: "Colecciono vinilos y entradas viejas. Voy a las cuatro noches de U2.",
    sigue: ["u2oficial", "foofighters", "elcuartetodenos"], novedades: ["u2oficial"] },
  { usuario: "cande_rockera", nac: "2000-11-30", cancion: "Yendo a la casa de Damián - El Cuarteto de Nos",
    bio: "Del cuarteto al rock, con pasada por el pop. Ahorrando para el Arena.",
    sigue: ["elcuartetodenos", "tanbionica", "ciroylospersas", "paulolondra"], novedades: ["elcuartetodenos"] },
  { usuario: "fede_arena", nac: "1997-02-14", cancion: "Adan y Eva - Paulo Londra",
    bio: "Trap, urbano y buena onda. Siempre pidiendo el cumple en un recital.",
    sigue: ["paulolondra", "duki", "trueno", "karolg"], novedades: ["trueno"] },
  { usuario: "sofi_primera_fila", nac: "2002-07-08", cancion: "Te Mando Flores - Fonseca",
    bio: "Primera fila o nada. Romántica y de balada.",
    sigue: ["fonseca", "sinbandera", "laurapausini", "ricardomontaner"], novedades: ["fonseca", "sinbandera"] },
  { usuario: "lucho_cuarteto", nac: "1996-12-05", cancion: "Rayando el Sol - Maná",
    bio: "Rock latino de los 90 y mucho mate. Maná en River, no me lo pierdo.",
    sigue: ["mana_demo", "ciroylospersas", "tanbionica"], novedades: ["mana_demo"] },
  { usuario: "vale_pop", nac: "1999-03-21", cancion: "Provenza - Karol G",
    bio: "Pop latino, reggaetón y playlists para el viaje. Karol G en River.",
    sigue: ["karolg", "maluma", "pitbull", "morat"], novedades: ["karolg", "maluma"] },
  { usuario: "bruno_trap", nac: "2004-05-09", cancion: "Argentina - Trueno",
    bio: "Rap, freestyle y barrio. Trueno en el Arena en abril.",
    sigue: ["trueno", "duki", "paulolondra", "quevedo"], novedades: ["trueno", "duki"] },
];

// ---------------------------------------------------------------- PUBLICACIONES
// hace: horas atrás. likes: quiénes le dieron "me gusta".
// comentarios: { autor, texto, respuestas: [{ autor, texto }] }
const POSTS = [
  { autor: "lauu_recitales", hace: 3, texto: "¡Ya tengo entrada para Tan Biónica en el Movistar Arena el 12 de febrero! Después de verlos en Vélez no podía faltar. ¿Quién más va?",
    likes: ["cande_rockera", "nacho_en_el_pogo", "lucho_cuarteto", "mica.cosquin", "sofi_primera_fila"],
    comentarios: [
      { autor: "cande_rockera", texto: "Yo voy el 25 de abril, a la última fecha. ¡Nos vemos en el Arena!",
        respuestas: [{ autor: "lauu_recitales", texto: "Buenísimo, ahí estaré mirando si repiten el setlist." }] },
      { autor: "lucho_cuarteto", texto: "Qué banda. Que no te falte la bandera." },
    ] },
  { autor: "nacho_en_el_pogo", hace: 7, texto: "Airbag cierra el año en River el 11 de diciembre. Ya tengo todo listo, el pogo va a ser épico.",
    likes: ["lauu_recitales", "tomi_vinilo", "lucho_cuarteto", "bruno_trap"],
    comentarios: [
      { autor: "tomi_vinilo", texto: "Dale, nos vemos en el campo. Llevá agua que va a hacer calor." },
    ] },
  { autor: "mica.cosquin", hace: 12, texto: "Me quedé escuchando \"Cómo Te Atreves\" una hora seguida. Morat tiene esa magia de hacerte cantar sin darte cuenta.",
    likes: ["sofi_primera_fila", "vale_pop", "lauu_recitales"],
    comentarios: [
      { autor: "vale_pop", texto: "Mi favorita es \"Besos en Guerra\". La puse en todas mis playlists.",
        respuestas: [{ autor: "mica.cosquin", texto: "Esa también es un clásico, no falla en ningún cumpleaños." }] },
    ] },
  { autor: "tomi_vinilo", hace: 20, texto: "Primera de las cuatro noches de U2 en River el 23 de marzo. Ya estoy buscando entrada para las otras fechas. Recomendaciones para no pagar de más: nada de reventa.",
    likes: ["nacho_en_el_pogo", "fede_arena", "lucho_cuarteto"],
    comentarios: [
      { autor: "fede_arena", texto: "Tengo un amigo que consiguió por la web oficial el día que salieron. Fijate ahí primero." },
    ] },
  { autor: "cande_rockera", hace: 26, texto: "Ayer en el cumple de mi prima pusieron \"Yendo a la casa de Damián\" y cantó hasta el abuelo. Cuarteto de Nos es patrimonio.",
    likes: ["lauu_recitales", "nacho_en_el_pogo", "tomi_vinilo", "bruno_trap"],
    comentarios: [
      { autor: "nacho_en_el_pogo", texto: "El 22 de mayo en el Arena. Ya empecé a juntar." },
    ] },
  { autor: "fede_arena", hace: 31, texto: "Paulo Londra en el Kempes el 16 de enero. Armamos grupo para viajar, ¿quién se suma?",
    likes: ["bruno_trap", "vale_pop", "cande_rockera"],
    comentarios: [
      { autor: "bruno_trap", texto: "Yo me sumo. Si alquilamos entre cuatro sale barato.",
        respuestas: [{ autor: "fede_arena", texto: "Perfecto, armamos el grupo y organizamos." }] },
    ] },
  { autor: "sofi_primera_fila", hace: 40, texto: "Fonseca en el Gran Rex el 6 de marzo. Un teatro así es lo más lindo para escucharlo. Ya tengo mi entrada, ¡no me la pierdo!",
    likes: ["mica.cosquin", "vale_pop", "lauu_recitales", "cande_rockera"],
    comentarios: [
      { autor: "mica.cosquin", texto: "Yo también voy. Cantemos \"Te Mando Flores\" a todo pulmón." },
    ] },
  { autor: "lucho_cuarteto", hace: 48, texto: "Maná por primera vez en River el 10 de diciembre. Los escucho desde chico con mi viejo. Va a ser una noche para recordar.",
    likes: ["nacho_en_el_pogo", "tomi_vinilo", "lauu_recitales", "vale_pop", "sofi_primera_fila"],
    comentarios: [
      { autor: "tomi_vinilo", texto: "\"Rayando el Sol\" tiene que sonar sí o sí." },
      { autor: "sofi_primera_fila", texto: "Qué lindo recuerdo con tu viejo. Disfrutalo mucho." },
    ] },
  { autor: "vale_pop", hace: 55, texto: "Karol G en River el 5 de febrero. Ya estoy ensayando los pasos de \"Provenza\" frente al espejo, no me juzguen.",
    likes: ["mica.cosquin", "sofi_primera_fila", "fede_arena", "bruno_trap"],
    comentarios: [
      { autor: "mica.cosquin", texto: "Jajaja, yo también. Nos vemos en el campo.",
        respuestas: [{ autor: "vale_pop", texto: "Dale, ¡y a pedir foto de grupo!" }] },
    ] },
  { autor: "bruno_trap", hace: 62, texto: "Trueno en el Movistar Arena el 11 de abril. Después de TURR4ZO se viene el mejor show de su carrera, estoy seguro.",
    likes: ["fede_arena", "vale_pop", "nacho_en_el_pogo"],
    comentarios: [
      { autor: "fede_arena", texto: "\"Tierra Zanta\" en vivo tiene que ser una locura." },
    ] },
  { autor: "lauu_recitales", hace: 70, texto: "Cosquín Rock 2027 el 6 y 7 de febrero con Ciro y Los Persas y Tan Biónica en la grilla. Ya empecé a ver cómo llegar desde Buenos Aires.",
    likes: ["cande_rockera", "nacho_en_el_pogo", "lucho_cuarteto"],
    comentarios: [
      { autor: "nacho_en_el_pogo", texto: "Tengo lugar en un auto. Salimos el jueves a la noche si quieren.",
        respuestas: [{ autor: "lauu_recitales", texto: "¡Me anoto! Armamos el plan por mensaje." }] },
    ] },
  { autor: "mica.cosquin", hace: 78, texto: "Tip para el que vaya a recitales de arena: llegar temprano, cargar el celular y usar zapatillas cómodas. Aprendí por las malas.",
    likes: ["lauu_recitales", "sofi_primera_fila", "vale_pop", "cande_rockera", "lucho_cuarteto"],
    comentarios: [
      { autor: "sofi_primera_fila", texto: "Sumo: ropa por capas, adentro a veces hay frío y después calor." },
    ] },
  { autor: "sofi_primera_fila", hace: 90, texto: "Laura Pausini el 17 de febrero y Sin Bandera el 27, los dos en el Movistar Arena. Febrero va a estar muy romántico.",
    likes: ["mica.cosquin", "vale_pop", "lucho_cuarteto"],
    comentarios: [
      { autor: "lucho_cuarteto", texto: "Mi mamá ya sacó las dos. Dice que no se pierde ninguna." },
    ] },
  { autor: "tomi_vinilo", hace: 100, texto: "Encontré un vinilo de Soda Stereo en una feria por la mitad del precio. Esos días en que el universo se alinea.",
    likes: ["cande_rockera", "nacho_en_el_pogo", "fede_arena"],
    comentarios: [] },
  { autor: "fede_arena", hace: 110, texto: "Pregunta seria: ¿qué recital fue el mejor que vieron en 2026? Yo voto Airbag en Vélez, no hubo ninguno igual.",
    likes: ["nacho_en_el_pogo", "lauu_recitales", "bruno_trap"],
    comentarios: [
      { autor: "cande_rockera", texto: "Para mí Tan Biónica en Vélez. Lloré en \"Mil días\" bajo la lluvia.",
        respuestas: [{ autor: "lauu_recitales", texto: "Estuve ahí, yo también lloré. Fue de otro planeta." }] },
      { autor: "mica.cosquin", texto: "Morat en el Arena. Me quedé sin voz una semana." },
    ] },
  { autor: "bruno_trap", hace: 120, texto: "Escuchando TURR4ZO en bucle. Esa mezcla de rap argentino con samples de acá es oro puro.",
    likes: ["fede_arena", "vale_pop"],
    comentarios: [
      { autor: "fede_arena", texto: "Tremendo laburo. Mi favorita es \"Argentina\"." },
    ] },
  { autor: "nacho_en_el_pogo", hace: 135, texto: "Alguien sabe a qué hora abren puertas en River para Airbag? Quiero llegar temprano para conseguir buen lugar.",
    likes: ["lauu_recitales"],
    comentarios: [
      { autor: "tomi_vinilo", texto: "Mirá la web de la productora, ahí suelen publicar el horario unos días antes." },
    ] },
  { autor: "cande_rockera", hace: 150, texto: "Hoy descubrí que mi abuela es fan de Ricardo Montaner. Me regaló dos entradas para marzo, ¡la mejor nieta de recitales!",
    likes: ["sofi_primera_fila", "mica.cosquin", "lucho_cuarteto", "vale_pop"],
    comentarios: [
      { autor: "sofi_primera_fila", texto: "Qué dulce. Disfruten mucho de esa noche.",
        respuestas: [{ autor: "cande_rockera", texto: "Gracias, ya me estoy preparando para llorar con las baladas." }] },
    ] },
  { autor: "lucho_cuarteto", hace: 165, texto: "Mañana ensayo con la banda de amigos. Vamos a tocar una versión de \"Lamento boliviano\". Nos animamos a un bar del barrio.",
    likes: ["tomi_vinilo", "nacho_en_el_pogo", "lauu_recitales"],
    comentarios: [
      { autor: "nacho_en_el_pogo", texto: "Avisame el bar y la fecha, voy a gritar desde el fondo." },
    ] },
  { autor: "vale_pop", hace: 180, texto: "Maluma el 19 y 20 de febrero en el Arena. Estoy tentada de ir a las dos noches. ¿Es demasiado?",
    likes: ["mica.cosquin", "bruno_trap"],
    comentarios: [
      { autor: "fede_arena", texto: "Para mí no es demasiado. Si el presupuesto da, ¡adelante!" },
    ] },
];

// ---------------------------------------------------------------- PUBLICACIONES DE ARTISTAS
// Anuncios con datos reales de la agenda (fecha, lugar, gira). Sin frases inventadas atribuidas al artista.
const POSTS_ARTISTAS = [
  {
    "autor": "donomar",
    "hace": 2,
    "texto": "Próxima fecha: Estadio Vélez Sarsfield, Buenos Aires, el 23 de octubre de 2027. Las entradas ya están disponibles en LiveVibe.",
    "likes": [],
    "comentarios": []
  },
  {
    "autor": "morat",
    "hace": 8,
    "texto": "Nos vemos en Inglewood con YEM World Tour 2027: Intuit Dome, 26 de febrero de 2027. ¡Reservá tu entrada!",
    "likes": [
      "mica.cosquin",
      "vale_pop"
    ],
    "comentarios": [
      {
        "autor": "mica.cosquin",
        "texto": "Qué ganas de verlos en vivo.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "airbag",
    "hace": 14,
    "texto": "Buenos Aires · Estadio River Plate (Monumental) · 11 de diciembre de 2026. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "lauu_recitales",
      "nacho_en_el_pogo"
    ],
    "comentarios": [
      {
        "autor": "lauu_recitales",
        "texto": "Ya reservé mi entrada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "ciroylospersas",
    "hace": 20,
    "texto": "Próxima fecha: Arena Maipú, Mendoza, el 12 de diciembre de 2026. Las entradas ya están disponibles en LiveVibe.",
    "likes": [
      "lauu_recitales",
      "nacho_en_el_pogo",
      "cande_rockera",
      "lucho_cuarteto"
    ],
    "comentarios": [
      {
        "autor": "lauu_recitales",
        "texto": "No me lo pierdo por nada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "chano",
    "hace": 26,
    "texto": "Ya está disponible nuestra merch en LiveVibe: remeras, gorras, pósters y buzos. Pasá por la tienda del perfil.",
    "likes": [],
    "comentarios": []
  },
  {
    "autor": "paulolondra",
    "hace": 32,
    "texto": "Córdoba · Estadio Mario Alberto Kempes · 16 de enero de 2027. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "cande_rockera",
      "fede_arena",
      "bruno_trap"
    ],
    "comentarios": [
      {
        "autor": "cande_rockera",
        "texto": "Qué ganas de verlos en vivo.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "tanbionica",
    "hace": 38,
    "texto": "Próxima fecha: Estadio UNO, La Plata, el 12 de diciembre de 2026. Las entradas ya están disponibles en LiveVibe.",
    "likes": [
      "lauu_recitales",
      "cande_rockera",
      "lucho_cuarteto"
    ],
    "comentarios": [
      {
        "autor": "lauu_recitales",
        "texto": "Ya reservé mi entrada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "silvestredangond",
    "hace": 44,
    "texto": "Nos vemos en Sugar Land con El Baile de Todos: Smart Financial Centre, 11 de diciembre de 2026. ¡Reservá tu entrada!",
    "likes": [],
    "comentarios": []
  },
  {
    "autor": "quevedo",
    "hace": 50,
    "texto": "Madrid · Movistar Arena · 11 de abril de 2027. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "bruno_trap"
    ],
    "comentarios": [
      {
        "autor": "bruno_trap",
        "texto": "¡Ahí estaré!",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "duki",
    "hace": 56,
    "texto": "Ya está disponible nuestra merch en LiveVibe: remeras, gorras, pósters y buzos. Pasá por la tienda del perfil.",
    "likes": [
      "fede_arena",
      "bruno_trap"
    ],
    "comentarios": [
      {
        "autor": "fede_arena",
        "texto": "Qué ganas de verlos en vivo.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "elcuartetodenos",
    "hace": 62,
    "texto": "Nos vemos en Montevideo con Así Soy Yo: Punta Carretas Promenade, 19 de diciembre de 2026. ¡Reservá tu entrada!",
    "likes": [
      "nacho_en_el_pogo",
      "tomi_vinilo",
      "cande_rockera"
    ],
    "comentarios": [
      {
        "autor": "nacho_en_el_pogo",
        "texto": "Ya reservé mi entrada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "mana_demo",
    "hace": 68,
    "texto": "Buenos Aires · Estadio River Plate (Monumental) · 10 de diciembre de 2026. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "lucho_cuarteto"
    ],
    "comentarios": [
      {
        "autor": "lucho_cuarteto",
        "texto": "No me lo pierdo por nada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "angelatorres_demo",
    "hace": 74,
    "texto": "Próxima fecha: Movistar Arena, Buenos Aires, el 8 de diciembre de 2026. Las entradas ya están disponibles en LiveVibe.",
    "likes": [],
    "comentarios": []
  },
  {
    "autor": "fonseca",
    "hace": 80,
    "texto": "Nos vemos en Buenos Aires con Antes Que El Tiempo Se Vaya Tour: Teatro Gran Rex, 6 de marzo de 2027. ¡Reservá tu entrada!",
    "likes": [
      "mica.cosquin",
      "sofi_primera_fila"
    ],
    "comentarios": [
      {
        "autor": "mica.cosquin",
        "texto": "Qué ganas de verlos en vivo.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "karolg",
    "hace": 86,
    "texto": "Buenos Aires · Estadio River Plate · 5 de febrero de 2027. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "fede_arena",
      "vale_pop"
    ],
    "comentarios": [
      {
        "autor": "fede_arena",
        "texto": "Ya reservé mi entrada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "maluma",
    "hace": 92,
    "texto": "Próxima fecha: Movistar Arena, Buenos Aires, el 19 de febrero de 2027. Las entradas ya están disponibles en LiveVibe.",
    "likes": [
      "vale_pop"
    ],
    "comentarios": [
      {
        "autor": "vale_pop",
        "texto": "No me lo pierdo por nada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "trueno",
    "hace": 98,
    "texto": "Nos vemos en Buenos Aires con TURR4ZO World Tour: Movistar Arena, 11 de abril de 2027. ¡Reservá tu entrada!",
    "likes": [
      "lauu_recitales",
      "fede_arena",
      "bruno_trap"
    ],
    "comentarios": [
      {
        "autor": "lauu_recitales",
        "texto": "¡Ahí estaré!",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "reik",
    "hace": 104,
    "texto": "Buenos Aires · Movistar Arena · 14 de febrero de 2027. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "mica.cosquin"
    ],
    "comentarios": [
      {
        "autor": "mica.cosquin",
        "texto": "Qué ganas de verlos en vivo.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "sinbandera",
    "hace": 110,
    "texto": "Próxima fecha: Movistar Arena, Buenos Aires, el 27 de febrero de 2027. Las entradas ya están disponibles en LiveVibe.",
    "likes": [
      "sofi_primera_fila"
    ],
    "comentarios": [
      {
        "autor": "sofi_primera_fila",
        "texto": "Ya reservé mi entrada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "laoreja",
    "hace": 116,
    "texto": "Nos vemos en Buenos Aires con Tantas cosas que contar Tour 2027: Movistar Arena, 19 de marzo de 2027. ¡Reservá tu entrada!",
    "likes": [],
    "comentarios": []
  },
  {
    "autor": "haash",
    "hace": 122,
    "texto": "Buenos Aires · Movistar Arena · 17 de marzo de 2027. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "mica.cosquin"
    ],
    "comentarios": [
      {
        "autor": "mica.cosquin",
        "texto": "¡Ahí estaré!",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "pitbull",
    "hace": 128,
    "texto": "Próxima fecha: Movistar Arena, Buenos Aires, el 13 de febrero de 2027. Las entradas ya están disponibles en LiveVibe.",
    "likes": [
      "vale_pop"
    ],
    "comentarios": [
      {
        "autor": "vale_pop",
        "texto": "Qué ganas de verlos en vivo.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "laurapausini",
    "hace": 134,
    "texto": "Nos vemos en Buenos Aires: Movistar Arena, 17 de febrero de 2027. ¡Reservá tu entrada!",
    "likes": [
      "sofi_primera_fila"
    ],
    "comentarios": [
      {
        "autor": "sofi_primera_fila",
        "texto": "Ya reservé mi entrada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "ricardomontaner",
    "hace": 140,
    "texto": "Buenos Aires · Movistar Arena · 24 de marzo de 2027. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "sofi_primera_fila"
    ],
    "comentarios": [
      {
        "autor": "sofi_primera_fila",
        "texto": "No me lo pierdo por nada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "louistomlinson",
    "hace": 146,
    "texto": "Próxima fecha: Movistar Arena, Buenos Aires, el 2 de abril de 2027. Las entradas ya están disponibles en LiveVibe.",
    "likes": [],
    "comentarios": []
  },
  {
    "autor": "foofighters",
    "hace": 152,
    "texto": "Nos vemos en Buenos Aires con Take Cover Tour: Estadio River Plate, 25 de febrero de 2027. ¡Reservá tu entrada!",
    "likes": [
      "nacho_en_el_pogo",
      "tomi_vinilo"
    ],
    "comentarios": [
      {
        "autor": "nacho_en_el_pogo",
        "texto": "Qué ganas de verlos en vivo.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "u2oficial",
    "hace": 158,
    "texto": "Buenos Aires · Estadio River Plate · 23 de marzo de 2027. Ya podés reservar tu entrada desde LiveVibe.",
    "likes": [
      "tomi_vinilo"
    ],
    "comentarios": [
      {
        "autor": "tomi_vinilo",
        "texto": "Ya reservé mi entrada.",
        "respuestas": []
      }
    ]
  },
  {
    "autor": "rauwalejandro",
    "hace": 164,
    "texto": "Ya está disponible nuestra merch en LiveVibe: remeras, gorras, pósters y buzos. Pasá por la tienda del perfil.",
    "likes": [],
    "comentarios": []
  },
  {
    "autor": "paulolondra",
    "hace": 170,
    "texto": "Ya está disponible la merch en LiveVibe: remera, gorra, póster y buzo. Encontrala en la tienda del perfil.",
    "likes": [
      "cande_rockera",
      "fede_arena",
      "bruno_trap"
    ],
    "comentarios": []
  },
  {
    "autor": "ciroylospersas",
    "hace": 175,
    "texto": "Ya está disponible la merch en LiveVibe: remera, gorra, póster y buzo. Encontrala en la tienda del perfil.",
    "likes": [
      "lauu_recitales",
      "nacho_en_el_pogo",
      "cande_rockera",
      "lucho_cuarteto"
    ],
    "comentarios": []
  },
  {
    "autor": "fonseca",
    "hace": 180,
    "texto": "Ya está disponible la merch en LiveVibe: remera, gorra, póster y buzo. Encontrala en la tienda del perfil.",
    "likes": [
      "mica.cosquin",
      "sofi_primera_fila"
    ],
    "comentarios": []
  }
];


// ---------------------------------------------------------------- RESERVAS
// El evento se busca por artista + fecha. Si no existe (o ya no hay entradas), se saltea y se avisa.
// estado: "confirmada" (por defecto), "cancelada" o "asistió" (solo para eventos que ya pasaron).
const RESERVAS = [
  { fan: "lauu_recitales", artista: "tanbionica", fecha: "2027-02-12", cantidad: 2 },
  { fan: "lauu_recitales", artista: "airbag", fecha: "2026-12-11", cantidad: 1 },
  { fan: "lauu_recitales", artista: "ciroylospersas", fecha: "2027-01-23", cantidad: 2 },
  { fan: "lauu_recitales", artista: "tanbionica", fecha: "2026-12-05", cantidad: 2, estado: "asistió" },
  { fan: "nacho_en_el_pogo", artista: "airbag", fecha: "2026-12-11", cantidad: 2 },
  { fan: "nacho_en_el_pogo", artista: "foofighters", fecha: "2027-02-25", cantidad: 1 },
  { fan: "nacho_en_el_pogo", artista: "elcuartetodenos", fecha: "2027-05-22", cantidad: 2 },
  { fan: "mica.cosquin", artista: "fonseca", fecha: "2027-03-06", cantidad: 2 },
  { fan: "mica.cosquin", artista: "haash", fecha: "2027-03-17", cantidad: 1 },
  { fan: "mica.cosquin", artista: "reik", fecha: "2027-02-14", cantidad: 2 },
  { fan: "mica.cosquin", artista: "morat", fecha: "2026-09-30", cantidad: 2, estado: "asistió" },
  { fan: "tomi_vinilo", artista: "u2oficial", fecha: "2027-03-23", cantidad: 2 },
  { fan: "tomi_vinilo", artista: "u2oficial", fecha: "2027-03-29", cantidad: 2 },
  { fan: "tomi_vinilo", artista: "foofighters", fecha: "2027-02-25", cantidad: 2 },
  { fan: "cande_rockera", artista: "tanbionica", fecha: "2027-04-25", cantidad: 2 },
  { fan: "cande_rockera", artista: "elcuartetodenos", fecha: "2027-05-22", cantidad: 1 },
  { fan: "cande_rockera", artista: "ricardomontaner", fecha: "2027-03-24", cantidad: 2 },
  { fan: "cande_rockera", artista: "tanbionica", fecha: "2026-12-05", cantidad: 1, estado: "asistió" },
  { fan: "fede_arena", artista: "paulolondra", fecha: "2027-01-16", cantidad: 3 },
  { fan: "fede_arena", artista: "trueno", fecha: "2027-04-11", cantidad: 2 },
  { fan: "fede_arena", artista: "karolg", fecha: "2027-02-05", cantidad: 1, estado: "cancelada" },
  { fan: "sofi_primera_fila", artista: "laurapausini", fecha: "2027-02-17", cantidad: 2 },
  { fan: "sofi_primera_fila", artista: "sinbandera", fecha: "2027-02-27", cantidad: 2 },
  { fan: "sofi_primera_fila", artista: "fonseca", fecha: "2027-03-06", cantidad: 1 },
  { fan: "sofi_primera_fila", artista: "ricardomontaner", fecha: "2027-03-27", cantidad: 2 },
  { fan: "lucho_cuarteto", artista: "mana_demo", fecha: "2026-12-10", cantidad: 3 },
  { fan: "lucho_cuarteto", artista: "ciroylospersas", fecha: "2026-12-12", cantidad: 1 },
  { fan: "vale_pop", artista: "karolg", fecha: "2027-02-05", cantidad: 2 },
  { fan: "vale_pop", artista: "maluma", fecha: "2027-02-19", cantidad: 2 },
  { fan: "vale_pop", artista: "pitbull", fecha: "2027-02-13", cantidad: 1 },
  { fan: "vale_pop", artista: "angelatorres_demo", fecha: "2026-12-08", cantidad: 2 },
  { fan: "bruno_trap", artista: "trueno", fecha: "2027-04-11", cantidad: 1 },
  { fan: "bruno_trap", artista: "paulolondra", fecha: "2027-01-16", cantidad: 1 },
  // Asistencias a shows reales que ya pasaron (dan las insignias: 1 aficionado, 5 fanático, 10 obsesionado)
  { fan: "mica.cosquin", artista: "morat", fecha: "2026-09-24", cantidad: 1, estado: "asistió" },
  { fan: "mica.cosquin", artista: "morat", fecha: "2026-09-25", cantidad: 1, estado: "asistió" },
  { fan: "mica.cosquin", artista: "morat", fecha: "2026-09-26", cantidad: 1, estado: "asistió" },
  { fan: "mica.cosquin", artista: "morat", fecha: "2026-09-29", cantidad: 1, estado: "asistió" },
  { fan: "mica.cosquin", artista: "paulolondra", fecha: "2026-11-28", cantidad: 1, estado: "asistió" },
  { fan: "mica.cosquin", artista: "paulolondra", fecha: "2026-12-03", cantidad: 1, estado: "asistió" },
  { fan: "mica.cosquin", artista: "ciroylospersas", fecha: "2026-11-13", cantidad: 1, estado: "asistió" },
  { fan: "mica.cosquin", artista: "tanbionica", fecha: "2026-12-05", cantidad: 1, estado: "asistió" },
  { fan: "mica.cosquin", artista: "silvestredangond", fecha: "2026-05-22", cantidad: 1, estado: "asistió" },
  { fan: "nacho_en_el_pogo", artista: "ciroylospersas", fecha: "2026-11-13", cantidad: 1, estado: "asistió" },
  { fan: "nacho_en_el_pogo", artista: "tanbionica", fecha: "2026-12-05", cantidad: 1, estado: "asistió" },
  { fan: "nacho_en_el_pogo", artista: "paulolondra", fecha: "2026-11-28", cantidad: 1, estado: "asistió" },
  { fan: "nacho_en_el_pogo", artista: "paulolondra", fecha: "2026-12-03", cantidad: 1, estado: "asistió" },
  { fan: "nacho_en_el_pogo", artista: "morat", fecha: "2026-09-30", cantidad: 1, estado: "asistió" },
  { fan: "lauu_recitales", artista: "ciroylospersas", fecha: "2026-11-13", cantidad: 1, estado: "asistió" },
  { fan: "lauu_recitales", artista: "morat", fecha: "2026-09-30", cantidad: 1, estado: "asistió" },
  { fan: "lauu_recitales", artista: "morat", fecha: "2026-09-29", cantidad: 1, estado: "asistió" },
  { fan: "lauu_recitales", artista: "paulolondra", fecha: "2026-11-28", cantidad: 1, estado: "asistió" },
  { fan: "cande_rockera", artista: "ciroylospersas", fecha: "2026-11-13", cantidad: 1, estado: "asistió" },
  { fan: "cande_rockera", artista: "paulolondra", fecha: "2026-11-28", cantidad: 1, estado: "asistió" },
  { fan: "fede_arena", artista: "paulolondra", fecha: "2026-11-28", cantidad: 1, estado: "asistió" },
  { fan: "fede_arena", artista: "paulolondra", fecha: "2026-12-03", cantidad: 1, estado: "asistió" },
  { fan: "bruno_trap", artista: "paulolondra", fecha: "2026-12-03", cantidad: 1, estado: "asistió" },
  { fan: "vale_pop", artista: "morat", fecha: "2026-09-29", cantidad: 1, estado: "asistió" },
  { fan: "vero", artista: "ciroylospersas", fecha: "2026-11-13", cantidad: 1, estado: "asistió" },
  { fan: "polar", artista: "morat", fecha: "2026-09-30", cantidad: 1, estado: "asistió" },
];

// ---------------------------------------------------------------- MERCH
// Nombre que se muestra en los artículos. Si el usuario no existe en la base, se saltea.
const ETIQUETA = {
  donomar: "Donomar", morat: "Morat", airbag: "Airbag", ciroylospersas: "Ciro y Los Persas",
  chano: "Chano", paulolondra: "Paulo Londra", tanbionica: "Tan Biónica",
  silvestredangond: "Silvestre Dangond", quevedo: "Quevedo", duki: "Duki",
  elcuartetodenos: "El Cuarteto de Nos", mana_demo: "Maná", angelatorres_demo: "Ángela Torres",
  fonseca: "Fonseca", karolg: "Karol G", maluma: "Maluma", trueno: "Trueno", reik: "Reik",
  sinbandera: "Sin Bandera", laoreja: "La Oreja de Van Gogh", haash: "Ha*Ash", pitbull: "Pitbull",
  laurapausini: "Laura Pausini", ricardomontaner: "Ricardo Montaner", louistomlinson: "Louis Tomlinson",
  foofighters: "Foo Fighters", u2oficial: "U2", rauwalejandro: "Rauw Alejandro",
};

// Stock variado para que se vean artículos "Quedan pocos" y "Agotado"
const STOCKS = [40, 18, 60, 3, 25, 12, 5, 80, 30, 0];
const stockPara = (clave) => {
  let h = 0;
  for (const c of clave) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return STOCKS[h % STOCKS.length];
};

const BASE = [
  { n: "Remera negra con logo", d: "Remera de algodón, estampa frontal. Artículo de demostración.", p: 38000 },
  { n: "Gorra bordada", d: "Gorra con visera curva y logo bordado. Artículo de demostración.", p: 26000 },
  { n: "Póster de la gira", d: "Póster de 50 x 70 cm en papel ilustración. Artículo de demostración.", p: 12000 },
  { n: "Buzo con capucha", d: "Buzo de friza con capucha y estampa. Artículo de demostración.", p: 82000 },
];

// Artículos propios de algunos artistas
const EXTRA = {
  airbag: [{ n: "Púa de guitarra (pack x5)", d: "Cinco púas con el logo. Artículo de demostración.", p: 9000 }],
  tanbionica: [{ n: "Tote bag \"El Regreso\"", d: "Bolsa de tela con estampa. Artículo de demostración.", p: 18000 }],
  ciroylospersas: [{ n: "Bandana estampada", d: "Bandana de algodón estampada. Artículo de demostración.", p: 14000 }],
  trueno: [{ n: "Vinilo TURR4ZO (edición de colección)", d: "Vinilo de colección. Artículo de demostración.", p: 95000, stock: 5 }],
  morat: [{ n: "Taza de cerámica", d: "Taza de 350 ml con el logo. Artículo de demostración.", p: 16000 }],
  elcuartetodenos: [{ n: "Pins metálicos (set x3)", d: "Tres pins esmaltados. Artículo de demostración.", p: 11000 }],
  karolg: [{ n: "Botella térmica", d: "Botella de acero de 600 ml. Artículo de demostración.", p: 32000 }],
  u2oficial: [{ n: "Entrada coleccionable (réplica)", d: "Réplica de papel para coleccionar. Artículo de demostración.", p: 8000, stock: 0 }],
};

// ---------------------------------------------------------------- Carga
async function main() {
  const hash = await bcrypt.hash(CONTRASENIA, 10);
  const client = await pool.connect();
  const r = { fans: 0, seguim: 0, posts: 0, likes: 0, coment: 0, merch: 0, saltearMerch: [], reservas: 0, saltearReservas: [] };

  try {
    await client.query("BEGIN");

    // 1. Fans
    for (const f of FANS) {
      const existe = await client.query("SELECT 1 FROM usuario WHERE nombre_usuario = $1", [f.usuario]);
      if (existe.rowCount) continue;
      await client.query(
        `INSERT INTO usuario (nombre_usuario, email, contrasenia_hash, fecha_nac, fecha_alta, biografia, rol)
         VALUES ($1, $2, $3, $4, $5, $6, 'fan')`,
        [f.usuario, `${f.usuario}${DOMINIO}`, hash, f.nac, hace(24 * 30), f.bio],
      );
      await client.query("INSERT INTO fan (nombre_usuario, cancion_favorita) VALUES ($1, $2)", [f.usuario, f.cancion]);
      r.fans++;
    }

    // 2. Seguimientos (solo de artistas que existen)
    for (const f of FANS) {
      for (const a of f.sigue) {
        const art = await client.query("SELECT 1 FROM artista WHERE nombre_usuario = $1", [a]);
        if (!art.rowCount) continue;
        const tipos = ["sigue", ...(f.novedades.includes(a) ? ["novedades"] : [])];
        for (const tipo of tipos) {
          const { rowCount } = await client.query(
            `INSERT INTO seguimiento (nombre_seguidor, nombre_seguido, tipo)
             SELECT $1::varchar, $2::varchar, $3::varchar
              WHERE NOT EXISTS (SELECT 1 FROM seguimiento
                                 WHERE nombre_seguidor = $1::varchar AND nombre_seguido = $2::varchar
                                   AND tipo = $3::varchar)`,
            [f.usuario, a, tipo],
          );
          r.seguim += rowCount;
        }
      }
    }

    // 3. Publicaciones, me gusta y comentarios
    for (const p of [...POSTS, ...POSTS_ARTISTAS]) {
      const existeAutor = await client.query("SELECT 1 FROM usuario WHERE nombre_usuario = $1", [p.autor]);
      if (!existeAutor.rowCount) continue;
      const fecha = hace(p.hace);
      let id;
      const ya = await client.query(
        "SELECT id_publicacion FROM publicacion WHERE nombre_autor = $1 AND contenido = $2",
        [p.autor, p.texto],
      );
      if (ya.rowCount) {
        id = ya.rows[0].id_publicacion;
      } else {
        const nueva = await client.query(
          `INSERT INTO publicacion (nombre_autor, contenido, fecha_publicacion)
           VALUES ($1, $2, $3) RETURNING id_publicacion`,
          [p.autor, p.texto, fecha],
        );
        id = nueva.rows[0].id_publicacion;
        r.posts++;
      }

      for (const quien of p.likes) {
        const { rowCount } = await client.query(
          `INSERT INTO me_gusta (id_publicacion, nombre_usuario, fecha)
           SELECT $1::int, $2::varchar, $3::timestamp
            WHERE NOT EXISTS (SELECT 1 FROM me_gusta
                               WHERE id_publicacion = $1::int AND nombre_usuario = $2::varchar)`,
          [id, quien, new Date(fecha.getTime() + 20 * 60 * 1000)],
        );
        r.likes += rowCount;
      }

      let minutos = 35;
      for (const c of p.comentarios) {
        let idPadre;
        const yaC = await client.query(
          `SELECT id_comentario FROM comentario
            WHERE id_publicacion = $1 AND nombre_autor = $2 AND contenido = $3`,
          [id, c.autor, c.texto],
        );
        if (yaC.rowCount) {
          idPadre = yaC.rows[0].id_comentario;
        } else {
          const nuevo = await client.query(
            `INSERT INTO comentario (id_publicacion, nombre_autor, id_comentario_padre, contenido, fecha_hora)
             VALUES ($1, $2, NULL, $3, $4) RETURNING id_comentario`,
            [id, c.autor, c.texto, new Date(fecha.getTime() + minutos * 60 * 1000)],
          );
          idPadre = nuevo.rows[0].id_comentario;
          r.coment++;
        }
        minutos += 25;

        for (const resp of c.respuestas ?? []) {
          const yaR = await client.query(
            `SELECT 1 FROM comentario
              WHERE id_publicacion = $1 AND nombre_autor = $2 AND contenido = $3`,
            [id, resp.autor, resp.texto],
          );
          if (yaR.rowCount) continue;
          await client.query(
            `INSERT INTO comentario (id_publicacion, nombre_autor, id_comentario_padre, contenido, fecha_hora)
             VALUES ($1, $2, $3, $4, $5)`,
            [id, resp.autor, idPadre, resp.texto, new Date(fecha.getTime() + minutos * 60 * 1000)],
          );
          r.coment++;
          minutos += 20;
        }
      }
    }

    // 5. Reservas de entradas (se hacen antes de mirar el merch para que los fans ya existan)
    const { rowCount: hayCantidad } = await client.query(
      `SELECT 1 FROM information_schema.columns
        WHERE table_name = 'reserva' AND column_name = 'cantidad'`,
    );
    for (const rv of RESERVAS) {
      const estado = rv.estado ?? "confirmada";
      const cant = hayCantidad ? rv.cantidad : 1;
      const etiqueta = `${rv.fan} -> ${rv.artista} ${rv.fecha}`;

      const existeFan = await client.query("SELECT 1 FROM usuario WHERE nombre_usuario = $1", [rv.fan]);
      if (!existeFan.rowCount) {
        r.saltearReservas.push(`${etiqueta} (el usuario no existe)`);
        continue;
      }
      const ev = await client.query(
        `SELECT id_evento, fecha::date < CURRENT_DATE AS paso
           FROM evento
          WHERE nombre_artista = $1 AND fecha = $2 AND estado <> 'cancelado'
          ORDER BY id_evento LIMIT 1`,
        [rv.artista, rv.fecha],
      );
      if (!ev.rowCount) {
        r.saltearReservas.push(`${etiqueta} (no hay evento)`);
        continue;
      }
      const { id_evento: idEvento, paso } = ev.rows[0];
      if (estado === "asistió" && !paso) {
        r.saltearReservas.push(`${etiqueta} (el evento todavía no pasó)`);
        continue;
      }
      const yaR = await client.query(
        "SELECT 1 FROM reserva WHERE id_evento = $1 AND nombre_usuario = $2",
        [idEvento, rv.fan],
      );
      if (yaR.rowCount) continue;

      // Las confirmadas y las asistidas ocupan entradas; las canceladas no
      if (estado !== "cancelada") {
        const desc = await client.query(
          `UPDATE entrada SET stock = stock - $2
            WHERE id_evento = $1 AND tipo_acceso = 'General' AND stock >= $2`,
          [idEvento, cant],
        );
        if (!desc.rowCount) {
          r.saltearReservas.push(`${etiqueta} (no quedan entradas)`);
          continue;
        }
      }
      const fechaReserva = hace(24 * (3 + (r.reservas % 20)));
      if (hayCantidad) {
        await client.query(
          `INSERT INTO reserva (id_evento, nombre_usuario, estado, fecha_reserva, cantidad)
           VALUES ($1, $2, $3, $4, $5)`,
          [idEvento, rv.fan, estado, fechaReserva, cant],
        );
      } else {
        await client.query(
          `INSERT INTO reserva (id_evento, nombre_usuario, estado, fecha_reserva)
           VALUES ($1, $2, $3, $4)`,
          [idEvento, rv.fan, estado, fechaReserva],
        );
      }
      r.reservas++;
    }

    // 4. Merch de cada artista que exista
    for (const [usuario, nombre] of Object.entries(ETIQUETA)) {
      const art = await client.query("SELECT 1 FROM artista WHERE nombre_usuario = $1", [usuario]);
      if (!art.rowCount) {
        r.saltearMerch.push(usuario);
        continue;
      }
      const lista = [...BASE, ...(EXTRA[usuario] ?? [])];
      for (const it of lista) {
        const titulo = `${nombre} - ${it.n}`.slice(0, 120);
        const ya = await client.query(
          "SELECT 1 FROM articulo WHERE nombre_artista = $1 AND nombre = $2",
          [usuario, titulo],
        );
        if (ya.rowCount) continue;
        await client.query(
          `INSERT INTO articulo (nombre_artista, nombre, descripcion, precio, stock, id_imagen)
           VALUES ($1, $2, $3, $4, $5, NULL)`,
          [usuario, titulo, it.d, it.p, it.stock ?? stockPara(usuario + it.n)],
        );
        r.merch++;
      }
    }

    await client.query(simular ? "ROLLBACK" : "COMMIT");

    console.log(simular ? "SIMULACIÓN (no se guardó nada):" : "Listo:");
    console.log(`  ${r.fans} fans nuevos, ${r.seguim} seguimientos`);
    console.log(`  ${r.posts} publicaciones, ${r.likes} me gusta, ${r.coment} comentarios`);
    console.log(`  ${r.reservas} reservas de entradas${hayCantidad ? "" : " (de a 1: la tabla no tiene columna cantidad)"}`);
    for (const s of r.saltearReservas) console.log(`    - saltada: ${s}`);
    console.log(`  ${r.merch} artículos de merch`);
    if (r.saltearMerch.length) {
      console.log(`  Sin merch (el artista todavía no está en la base): ${r.saltearMerch.join(", ")}`);
    }
    if (!simular) console.log(`\nCuentas: <usuario>${DOMINIO}  ·  contraseña: ${CONTRASENIA}`);
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("No se pudo cargar:", e.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();