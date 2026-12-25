/* =====================================================================
   CONTENIDO DE LA PÁGINA
   ---------------------------------------------------------------------
   Todo lo personal (textos, momentos, carta y razones) está aquí.
   Edita este archivo y la página se actualiza sola; no hace falta tocar
   el HTML ni el JavaScript.

   Reglas rápidas:
   - Cada texto va entre comillas "así".
   - Si un texto lleva comillas dobles dentro, usa comillas simples por
     fuera: 'Me dijo "hola"'.
   - Cada elemento de una lista termina con una coma.
   ===================================================================== */

window.CONTENIDO = {

  /* ---------- Cuenta regresiva ----------
     Tapa toda la página hasta la fecha de apertura y después se abre sola.

     abre:  fecha y hora exactas. La "Z" del final es la hora de Canarias en
            invierno, así que esto es el 31 de diciembre a las 12:00 a. m.
            en Adeje y el 30 de diciembre a las 7:00 p. m. en Colombia.
     clave: para entrar antes, agrega ?ver=tomas al final de la dirección.
     sinInternet: sale solo si ya es la hora pero no hay conexión para
            confirmarla (la hora se le pregunta a GitHub, no al celular).
  */
  espera: {
    abre: "2026-12-31T00:00:00Z",
    clave: "tomas",
    antes: "Brianna, ya casi es",
    titulo: "Tu cumpleaños",
    mensaje: "Hay una sorpresa preparándose. Estará lista el 31 de diciembre a las 12:00 a. m. en punto.",
    sinInternet: "Tu sorpresa necesita internet para abrirse. Revisa tu conexión y se abre sola.",
  },

  /* ---------- Portada ---------- */
  nombre: "Brianna",
  apellido: "Seecomar",
  edad: "18",

  portada: {
    antes: "Hoy celebro la vida de",
    titulo: "¡Feliz cumpleaños amor!",
    mensaje:
      "Hoy el mundo celebra el día en que llegaste a él, y yo celebro la suerte de tenerte en mi vida. Que este nuevo año (literalmente) te regale tanta felicidad como la que tú me das cada día.",
    boton: "Descubre lo que hice exclusivamente para ti"
  },

  /* ---------- El mundo el día que naciste ----------
     Un periódico del 31 de diciembre de 2008. Todos los datos están
     comprobados; si cambias alguno, que siga siendo cierto.

     foto: (opcional) una foto de ella de bebé, por ejemplo "img/bebe.jpg".
           Sale en blanco y negro, como en un periódico de verdad.
     pie:  (opcional) el texto debajo de la foto
  */
  naciste: {
    periodico: "El Diario del 31",
    fecha: "Miércoles, 31 de diciembre de 2008",
    titular: "¡Llegó Brianna!",
    subtitulo: "El 2008 se guardó lo mejor para su último día",
    entradilla: "Mientras el mundo se preparaba para despedir el año, llegó la noticia más importante de 2008: nació Brianna Seecomar. Esto es lo que pasaba a su alrededor.",
    foto: "",
    pie: "",
    columnas: [
      {
        titulo: "España",
        notas: [
          { titulo: "España, campeona de Europa", texto: "El 29 de junio, un gol de Fernando Torres ante Alemania, en Viena, le dio a la selección su primera Eurocopa en 44 años." },
          { titulo: "Nadal, número uno del mundo", texto: "Ganó Wimbledon tras una final épica contra Federer, se colgó el oro en Pekín y el 18 de agosto llegó por primera vez a lo más alto." },
          { titulo: "Llega Spotify", texto: "El 7 de octubre, España fue uno de los primeros países donde se pudo escuchar música en Spotify." },
        ],
      },
      {
        titulo: "Colombia",
        notas: [
          { titulo: "Operación Jaque", texto: "El 2 de julio, el Ejército rescató a 15 secuestrados, entre ellos Íngrid Betancourt, en una operación que dio la vuelta al mundo." },
          { titulo: "Juanes arrasa en los Grammy Latinos", texto: "El 13 de noviembre se llevó cinco premios, entre ellos grabación y canción del año por «Me enamora»." },
          { titulo: "Medallas en Pekín", texto: "Diego Salazar ganó plata en pesas y Jackeline Rentería, bronce en lucha." },
        ],
      },
      {
        titulo: "El mundo",
        notas: [
          { titulo: "Obama gana las elecciones", texto: "El 4 de noviembre fue elegido el primer presidente afroamericano de Estados Unidos." },
          { titulo: "Los Juegos de Pekín", texto: "Usain Bolt corrió los 100 metros en 9,69 segundos y Michael Phelps ganó ocho medallas de oro." },
          { titulo: "Nacen las apps", texto: "En julio abrió la App Store del iPhone y en septiembre se presentó el primer celular con Android." },
        ],
      },
    ],
    // Recuadros al pie del periódico
    datos: [
      { titulo: "Un segundo de más", texto: "Tu día fue un segundo más largo: en Canarias, los relojes marcaron 23:59:60 antes de llegar a 2009." },
      { titulo: "El día 366", texto: "2008 fue bisiesto: tuvo 366 días, y tú llegaste en el último." },
      { titulo: "La luna", texto: "Era una luna creciente de cuatro días, una rodajita que se veía al anochecer." },
      { titulo: "En el cine", texto: "Fue el año de WALL·E, El caballero oscuro, Mamma mia! y Crepúsculo." },
    ],
  },

  /* ---------- Feliz cumpleaños en muchos idiomas ----------
     Cada uno es un sello del pasaporte. Al tocarlo, el celular lo lee en voz
     alta si tiene una voz para ese idioma.

     idioma:  nombre en español
     nativo:  nombre en ese idioma
     frase:   la felicitación
     lectura: (opcional) cómo se lee, para los que no usan nuestro alfabeto
     voz:     código del idioma para la voz del celular
  */
  idiomas: [
    { idioma: "Inglés", nativo: "English", frase: "Happy birthday!", voz: "en-GB" },
    { idioma: "Francés", nativo: "Français", frase: "Joyeux anniversaire !", voz: "fr-FR" },
    { idioma: "Italiano", nativo: "Italiano", frase: "Buon compleanno!", voz: "it-IT" },
    { idioma: "Portugués", nativo: "Português", frase: "Feliz aniversário!", voz: "pt-BR" },
    { idioma: "Alemán", nativo: "Deutsch", frase: "Alles Gute zum Geburtstag!", voz: "de-DE" },
    { idioma: "Catalán", nativo: "Català", frase: "Per molts anys!", voz: "ca-ES" },
    { idioma: "Sueco", nativo: "Svenska", frase: "Grattis på födelsedagen!", voz: "sv-SE" },
    { idioma: "Griego", nativo: "Ελληνικά", frase: "Χρόνια πολλά!", lectura: "Chrónia pollá", voz: "el-GR" },
    { idioma: "Ruso", nativo: "Русский", frase: "С днём рождения!", lectura: "S dnyom rozhdéniya", voz: "ru-RU" },
    { idioma: "Turco", nativo: "Türkçe", frase: "Doğum günün kutlu olsun!", voz: "tr-TR" },
    { idioma: "Árabe", nativo: "العربية", frase: "عيد ميلاد سعيد!", lectura: "ʿĪd mīlād saʿīd", voz: "ar-SA" },
    { idioma: "Hebreo", nativo: "עברית", frase: "יום הולדת שמח!", lectura: "Yom huledet saméaj", voz: "he-IL" },
    { idioma: "Hindi", nativo: "हिन्दी", frase: "जन्मदिन मुबारक हो!", lectura: "Janmadin mubārak ho", voz: "hi-IN" },
    { idioma: "Tailandés", nativo: "ไทย", frase: "สุขสันต์วันเกิด!", lectura: "Sùk sǎn wan gòet", voz: "th-TH" },
    { idioma: "Chino mandarín", nativo: "中文", frase: "生日快乐！", lectura: "Shēngrì kuàilè", voz: "zh-CN" },
    { idioma: "Japonés", nativo: "日本語", frase: "お誕生日おめでとう！", lectura: "Otanjōbi omedetō", voz: "ja-JP" },
    { idioma: "Coreano", nativo: "한국어", frase: "생일 축하해!", lectura: "Saengil chukahae", voz: "ko-KR" },
    { idioma: "Español", nativo: "Español", frase: "¡Feliz cumpleaños, mi amor!", voz: "es-ES" },
  ],

  /* ---------- Línea del tiempo ----------
     Agrega, quita o reordena momentos. Aparecen en este mismo orden.

     fecha:       texto libre ("14 de febrero, 2024", "Verano 2023", ...)
     titulo:      título corto del momento
     descripcion: un par de frases
     imagen:      (opcional) ruta a una foto dentro de la carpeta img/,
                  por ejemplo "img/primera-cita.jpg". Déjalo en "" si no
                  tienes foto y se mostrará el emoji.
     emoji:       se muestra cuando no hay foto
  */
  momentos: [
    {
      fecha: "Noviembre · 2025",
      titulo: "El día que nos conocimos",
      descripcion: "El día en que mi vida cambió, aunque yo todavía no lo sabía.",
      imagen: "",
      emoji: "✨",
    },
    {
      fecha: "Diciembre · 2025",
      titulo: "Nuestra primera cita",
      descripcion: "Los nervios, las risas y las ganas de que esa noche no se acabara nunca.",
      imagen: "",
      emoji: "☕",
    },
    {
      fecha: "Junio · 2026",
      titulo: "Nuestra primera llamada",
      descripcion: "Dijiste que sí, y desde entonces me siento el más afortunado.",
      imagen: "",
      emoji: "💕",
    },
    {
      fecha: "Agosto · 2026",
      titulo: "Te dije lo mucho que generabas en mi corazón.",
      descripcion: "Descubrir lugares nuevos es mucho mejor si es de tu mano.",
      imagen: "",
      emoji: "✈️",
    },
    {
      fecha: "Octubre · 2026",
      titulo: "Jugamos por primera vezzzzz",
      descripcion: "Porque contigo hasta lo cotidiano se convierte en un recuerdo bonito.",
      imagen: "",
      emoji: "🌅",
    },
    {
      fecha: "Hoy",
      titulo: "Tu cumpleaños",
      descripcion: "Celebrando a la persona más increíble que conozco.",
      imagen: "",
      emoji: "🎂",
    },
  ],

  // Tarjeta que cierra la línea del tiempo
  finalLineaTiempo: {
    titulo: "Continuará…",
    descripcion: "Lo mejor todavía está por venir. Nos quedan miles de momentos por vivir juntos. Y sobretodo, el día que nos volveremos a ver.",
    emoji: "💞",
  },

  /* ---------- Nuestra distancia ----------
     El globo con los dos. Las horas, los kilómetros y los días se calculan solos.

     lat y lon:  coordenadas de cada uno (las tuyas son las de Bogotá; cámbialas
                 si estás en otra ciudad, en Google Maps salen con clic derecho)
     zona:       de aquí sale la hora de cada lugar
     encuentro:  el día que se ven, en formato "año-mes-día"
     cuando:     cómo se lee esa fecha debajo de los días
     texto:      {horas} se cambia por la diferencia de horas de ese momento
     llego:      lo que aparece cuando ya no faltan días
  */
  distancia: {
    yo: { lugar: "Colombia", lat: 4.711, lon: -74.072, zona: "America/Bogota" },
    ella: { lugar: "Adeje", lat: 28.1227, lon: -16.726, zona: "Atlantic/Canary" },
    encuentro: "2027-06-01",
    cuando: "en junio de 2027",
    texto: "Vivimos con {horas} horas de diferencia, pero siempre hay algo mío viajando hacia ti.",
    llego: "Ya llegó nuestro junio",
  },

  /* ---------- Carta ----------
     Reemplaza estos párrafos por tu propia carta.
     Cada texto entre comillas es un párrafo.

     audio: tu voz leyendo la carta. Guarda la grabación en la carpeta audio/
            y escribe aquí su nombre exacto. Sirve en mp3 o m4a. Mientras el
            archivo no exista, a ella no le aparece el reproductor.
  */
  carta: {
    audio: "audio/carta.mp3",
    audioTitulo: "Escúchala con mi voz",
    saludo: "Mi querida Bri:",
    parrafos: [
      "Hoy es tu día, y quería regalarte algo que no se pudiera envolver: un pedacito de todo lo que siento por ti.",
      "No todo el mundo cumple años un 31 de diciembte. Es una fecha poco común, y seguro más de una vez te ha tocado compartir tu día con las uvas, los abrazos de medianoche y la cuenta regresiva. Pero, mientras más lo pienso, más creo que no podías haber nacido otro día.",
      "El 31 de diciembre es cuando la gente vuelve a creer. Por muy difícil que haya sido el año, esa noche todos se permiten ilusionarse otra vez: se ponen metas, piden deseos y sienten que algo bueno está por comenzar.",
      "Y eso es justo lo que pasa cuando tú llegas a la vida de alguien. Llegas y dan ganas de empezar de nuevo, de soñar más en grande, de ser mejor. Lo que el mundo siente una sola noche al año, quienes te tenemos cerca lo sentimos cualquier día, solo porque estás tu.",
      "Por eso, cuando esta noche todos celebren la llegada de un nuevo año, yo voy a estar celebrando algo más importante: que un día como hoy llegaste tú.",
      "Ojalá este nuevo año te devuelva un poco de toda la ilusión que les das a los demás, que me diste a mi, y que cada meta que te propongas encuentre la forma de cumplirse.",
      "Feliz cumpleaños amor, y gracias por ser un nuevo comienzo para mi y quienes te conocemos."
    ],
    despedida: "Te amo con todo mi corazón,",
    firma: "Tomás",
  },

  /* ---------- Razones por las que te quiero ----------
     Pensado para 100 (o las que quieras): cada texto es un corazón
     numerado en la grilla. El título de la sección y el contador usan
     la cantidad automáticamente ("100 razones por las que te quiero").
  */
  razones: [
    "Porque tu risa es mi sonido favorito en el mundo.",
    "Por cómo te expresas.",
    "Porque contigo hasta lo cotidiano se siente especial.",
    "Por lo fuerte que eres, incluso en los días difíciles.",
    "Porque me haces querer ser una mejor persona.",
    "Por tus palabras, que arreglan cualquier mal día.",
    "Porque me entiendes sin que tenga que decir nada.",
    "Por la forma tan bonita en que cuidas a quienes quieres.",
    "Porque eres mi lugar seguro.",
    "Por todas las aventuras que hemos vivido y las que nos faltan.",
    "Porque eres hermosa.",
    "Por tus ojos que siempre me hacen entrar en trance.",
    "Por tus labios tan hermosos.",
    "Por tu piercing que hace que tu rostro resalte aún más.",
    "Por tu voz que cada que la escucho me alegra el día.",
    "Por tus historias y ocurrencias.",
    "Porque eres lo que siempre soñé",
    "Porque me haces sentir lo que nadie jamás había hecho",
    "Porque me demuestras que el amor va más allá de la distancia",
    "Porque cada día me enamoras más",
    "Por tus 'hola mi amor' recién levantada",
    "Por tu forma de demostrarme amor.",
    "Por tu manera de ver el mundo y sus problématicas",
    "Porque tienes una empatía increíble",
    "Simplemente porque eres tú.",
    "Porque contigo el tiempo se pasa volando, aunque hablemos durante horas.",
    "Por la paciencia que me tienes, incluso cuando no me la merezco.",
    "Porque haces que la diferencia horaria valga la pena.",
    "Por cómo se te iluminan los ojos cuando hablas de algo que te apasiona.",
    "Porque te encantan los idiomas y me encanta escucharte hablar de ellos.",
    "Por tu forma de decir mi nombre.",
    "Porque eres lo primero en lo que pienso al despertar.",
    "Porque eres lo último en lo que pienso antes de dormir.",
    "Por tu manera de hacer que todo parezca posible.",
    "Porque contigo puedo ser yo mismo sin miedo.",
    "Por lo inteligente que eres.",
    "Porque siempre tienes algo nuevo que enseñarme.",
    "Por tu curiosidad por todo.",
    "Porque me escuchas de verdad, incluso cuando hablo de tonterías.",
    "Por cómo te ríes de mis chistes, aunque sean malos.",
    "Porque tu sonrisa se nota hasta en tus mensajes.",
    "Por la forma en que me miras en las videollamadas.",
    "Porque me haces sentir querido todos los días.",
    "Por tu honestidad, aunque a veces cueste.",
    "Porque nunca dejas de sorprenderme.",
    "Por lo valiente que eres para ir detrás de lo que quieres.",
    "Porque tienes un corazón enorme.",
    "Por cómo cuidas cada detalle.",
    "Porque me apoyas en todo lo que hago.",
    "Por cómo celebras mis logros como si fueran tuyos.",
    "Porque confías en mí.",
    "Por las veces que me has calmado sin estar a mi lado.",
    "Porque hablar contigo es mi parte favorita del día.",
    "Por tus audios, que escucharía mil veces.",
    "Porque haces que un océano de distancia se sienta pequeño.",
    "Por todas las veces que nos hemos quedado hablando hasta muy tarde.",
    "Porque eres la primera persona a la que quiero contarle todo.",
    "Por cómo quieres a tu familia.",
    "Porque tratas bien a todo el mundo.",
    "Por tu sentido del humor.",
    "Porque cuento los días para abrazarte.",
    "Porque sueño con el día en que no tengamos que despedirnos por una pantalla.",
    "Por la ilusión que me da saber que en junio te voy a ver.",
    "Por lo auténtica que eres.",
    "Porque eres única y no hay nadie que se te parezca.",
    "Por cómo luchas por tus sueños.",
    "Porque me inspiras a luchar por los míos.",
    "Por tus ganas de conocer el mundo.",
    "Porque quiero conocer el mundo contigo.",
    "Porque haces que el futuro me emocione.",
    "Por como disfrutamos cuando jugamos online.",
    "Porque contigo aprendí que el amor también es paciencia.",
    "Por tu ternura.",
    "Porque eres preciosa incluso los días en que tú no lo ves.",
    "Por tu estilo, que es solo tuyo.",
    "Por lo bonito que te queda el pelo de cualquier forma.",
    "Por tu sonrisa cuando no sabes que te estoy mirando.",
    "Porque guardo cada foto que me mandas como un tesoro.",
    "Porque me encanta decirte cosas bonitas y ver cómo reaccionas.",
    "Porque me haces reír justo cuando más lo necesito.",
    "Por tu forma de consolarme.",
    "Porque me encanta que sepan que eres mi amor.",
    "Porque estoy orgulloso de todo lo que eres.",
    "Por la mujer increíble en la que te estás convirtiendo.",
    "Porque tengo la suerte de acompañarte en tus 18.",
    "Por todo lo que vas a lograr, que va a ser muchísimo.",
    "Porque crees en mí incluso cuando yo dudo.",
    "Por tus consejos, que siempre son justo lo que necesito.",
    "Porque me conoces mejor que nadie.",
    "Por tu forma de pedir perdón y de perdonar.",
    "Porque cuando algo va mal, lo arreglamos hablando.",
    "Porque me eliges cada día.",
    "Porque yo te elegiría a ti en cualquier vida.",
    "Por cómo cuidas de ti misma y de tu paz.",
    "Por lo dedicada que eres con todo lo que te importa.",
    "Porque escucharte hablar en otro idioma me deja sin palabras.",
    "Por tu acento, que me derrite.",
    "Por las palabras y expresiones tuyas que ya se me pegaron. TUTUIIIIII",
    "Porque hasta extrañarte me recuerda lo mucho que te quiero.",
    "Por cómo me cuentas tu día con todos los detalles.",
    "Porque contigo los silencios nunca son incómodos.",
    "Por las videollamadas en las que no hacemos nada y aun así son perfectas.",
    "Porque contigo hasta un “buenas noches” se siente como un abrazo.",
    "Porque haces que me olvide de cualquier preocupación.",
    "Porque eres mi calma en medio del caos.",
    "Por los videos mostrandome tu outfit.",
    "Porque sabes ser fuerte y dulce al mismo tiempo.",
    "Por lo responsable que eres.",
    "Porque tienes las ideas más creativas.",
    "Por tus mensajes largos, que leo una y otra vez.",
    "Porque contigo quiero construir algo grande.",
    "Por cada “te extraño” que me has dicho.",
    "Por cada “te quiero” que todavía me pone nervioso.",
    "Porque me haces sentir en casa, aunque estés a más de 6.500 kilómetros.",
    "Porque el cielo de Tenerife tiene la suerte de verte todos los días.",
    "Porque eres mi pensamiento favorito.",
    "Por cómo me motivas a no rendirme.",
    "Porque quererte es lo más fácil que he hecho en mi vida.",
    "Por lo buena amiga que eres.",
    "Porque eres la mejor decisión que he tomado.",
    "Por todas las canciones que ahora me recuerdan a ti.",
    "Porque cualquier cosa bonita que veo, quiero enseñártela.",
    "Porque nacer el último día del año fue el mejor final que pudo tener 2008.",
    "Porque el mundo es más bonito desde que estás en él.",
    "Porque eres mi persona.",
  ],

  // Mensaje que aparece al descubrir todas las razones
  razonesFinal: "…y miles de razones más que no caben en esta página. ♥",

  /* ---------- Deseos (las velas del pastel) ----------
     Cada deseo es una vela. Salen en este orden sin importar qué vela toque
     ella primero, así que el último de la lista siempre sale de último.
  */
  deseos: [
    "Que este año te rías hasta que te duela la barriga, por lo menos una vez a la semana.",
    "Que nunca pierdas esa forma tuya de ver el mundo.",
    "Que encuentres algo que te guste tanto que se te olvide mirar la hora.",
    "Que cuando dudes de ti, te acuerdes de todo lo que ya superaste.",
    "Que la distancia entre tú y yo sea cada vez más corta.",
    "Que tu empatía te alcance también para tratarte bien a ti.",
    "Que te equivoques sin miedo y después me lo cuentes muerta de risa.",
    "Que conozcas ese lugar con el que siempre has soñado.",
    "Que los días malos sean pocos, y que en esos me llames a mí primero.",
    "Que nadie te haga sentir que eres demasiado.",
    "Que nunca se te acaben las historias y las ocurrencias.",
    "Que descanses sin sentir culpa.",
    "Que aprendas algo nuevo solo porque te dio curiosidad.",
    "Que siempre haya alguien que te escuche tan bien como escuchas tú.",
    "Que nunca pierdas la esencia que te hace tu, que hace a Bri.",
    "Que la gente que quieres esté sana y cerquita.",
    "Que celebremos juntos muchos cumpleaños más.",
    "Que se te cumpla lo que vas a pedir ahora. Pide tu deseo amor.",
  ],

  // Mensaje que aparece a oscuras, al apagar la última vela
  deseosFinal: "Ahora cierra los ojos y pide el tuyo.",

  /* ---------- Sala de regalos ----------
     Cada regalo es una tarjeta para raspar. Pon los que quieras.

     titulo:  lo que hay detrás ("Te invito a comer")
     detalle: (opcional) una frase corta debajo
     emoji:   (opcional) dibujito de arriba
     porque:  (opcional) la ventana que sale al terminar de rasparlo, con el
              porqué del regalo. Puede ser:
                - un texto: una sola ventana con el título del regalo
                - una lista de ventanas, que salen una detrás de otra:
                  [{ emoji, titulo, texto }, { emoji, titulo, texto }]
              Después de destapado, el botón "Ver por qué" vuelve a abrirla.
  */
  regalos: [
    {
      emoji: "💄", titulo: "Te compro maquillaje", detalle: "Dime cuál quieres y es tuyo.",
      porque: "Porque se que te encanta maquillarte. Para mi eres hermosa sin nada, pero me encanta verte feliz y me encanta cuando me muestras como quedas arreglada. Escoge lo que quieras, la única condición es que como siempre, me muestres lo increíble que te queda.",
    },
    {
      emoji: "👗", titulo: "Te compro ropa", detalle: "Tú escoges, yo te digo que te queda hermosa.",
      porque: "Me encanta tu estilo, como te vistes, todo. Me fascina que me muestres tu outfit, y me gustaría que eso que te pongas sea un regalo mío. La única condición, es que me muestres lo genial que te queda y yo te diré lo que ya se: Te queda hermoso.",
    },
    {
      emoji: "🍝", titulo: "Te invito a comer", detalle: "Tú eliges el lugar.",
      porque: [
        {
          emoji: "🛵",
          titulo: "Hoy te mando comida",
          texto: "Aún no podemos sentarnos juntos como en nuestra primera salida, la comida irá a tu casa. Me encanta consentirte y que no sientas culpa. Elige lo que se te antoje, lo que tu quieras, yo me encargo de que te llegue y lo disfrutes.",
        },
        {
          emoji: "🤞",
          titulo: "Y una promesa",
          texto: "Cuando nos veamos, te prometo que iremos a tu sitio favorito y cenaremos, nada de por medio: solo tú y yo en la misma mesa disfrutando de la comida y de los dos juntos.",
        },
      ],
    },
    {
      emoji: "📖", titulo: "Te compro un libro", detalle: "El que más disfrutes leer",
      porque: "Se lo mucho que te encanta leer, y los muchos libros que te gustarían, nada me haría más feliz que regalarte un libro que te mueras por leer, dime cual quieres y podrás leerlo. Y cada que lo leas piensas en mi mi amor.",
    },
    {
      emoji: "🍿", titulo: "Noche de película", detalle: "Tú eliges y yo no me quejo.",
      porque: "Porque cualquier plan contigo es mi favorito, aunque cada uno esté frente a su pantalla. Tú eliges la película, le damos play al mismo tiempo, y yo no me quejo aunque sea la más cursi del mundo. Porque todo contigo me encanta, y pasar cualquier momento juntos sería increíble.",
    },
    {
      emoji: "❓", titulo: "Tu decides", detalle: "Abre tu mente.",
      porque: "Aquí, tienes la oportunidad de elegir, piensa en algo que quieras, que te haga ilusión, que siempre hayas querido, algo de lo que te antojes, tu solo dímelo y yo estaré encantado de concedertelo.",
    },
  ],

  // Mensaje que aparece al destapar todos los regalos
  regalosFinal: "Todos son tuyos. Tú me dices por cuál empezamos.",

  /* ---------- Pie de página ---------- */
  pie: "Hecho con todo mi amor para ti",
};
