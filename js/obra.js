/* =====================================================================
   La obra de la cuenta regresiva: el muñequito, con casco, arma un regalo
   gigante a martillazos. Mientras menos falta, más armado está: la tapa se
   pone en la última hora y el moño en los últimos diez segundos.

   crearObra(canvas) devuelve una función a la que js/main.js le avisa
   cuántos segundos faltan.
   ===================================================================== */
window.crearObra = (canvas, { quieto }) => {
  const ANCHO = 132;
  const ALTO = 74;
  const SUELO = 70;

  const BLOQUE = 8;
  const COLUMNAS = 6;
  const FILAS = 4;
  const BLOQUES = COLUMNAS * FILAS;
  const CON_TAPA = BLOQUES + 1;
  const CON_MONO = BLOQUES + 2;
  const DIAS_DE_OBRA = 36; // cuántos días antes de la fecha se puso el primer bloque

  const CAJA_X = 52;
  const EL_X = 27;
  const CAIDA = 300; // ms que tarda en caer cada pieza
  const GOLPE = 600; // ms entre martillazos

  const ROSA = ['#e27396', '#f5a9c1', '#b64c73'];
  const DORADO = ['#f0c971', '#ffe7ae', '#c4933f'];
  // Moño: B base, C claro, O oscuro
  const MONO = [
    '.CCCC............CCCC.',
    'CBBBBCC........CCBBBBC',
    'CBOOBBBC......CBBBOOBC',
    'CBOOOBBBCCCCCCBBBOOOBC',
    'CBBOOOBBCBBBBOBBOOOBBC',
    '.CBBOOBBCBBBBOBBOOBBC.',
    '..CBBBBBCBBBBOBBBBBC..',
    '....OOOOCBBBBOOOOO....',
    '.......CBBOOBBO.......',
    '.....CBBBO..CBBBO.....',
  ];

  const { obrero, contorno, lienzo } = window.PERSONAJES;
  const contexto = canvas.getContext('2d');
  canvas.width = ANCHO;
  canvas.height = ALTO;

  const rect = (g, x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };

  /* ---------- El regalo, pieza por pieza ----------
     Coordenadas desde la esquina de abajo a la izquierda de la caja. */
  function bloque(g, x, y, [base, claro, oscuro], ancho = BLOQUE, alto = BLOQUE) {
    rect(g, x, y, ancho, alto, base);
    rect(g, x, y, ancho, 1, claro);
    rect(g, x, y, 1, alto, claro);
    rect(g, x, y + alto - 1, ancho, 1, oscuro);
    rect(g, x + ancho - 1, y, 1, alto, oscuro);
  }

  function pieza(g, i, x, y) {
    if (i < BLOQUES) {
      const columna = i % COLUMNAS;
      const fila = Math.floor(i / COLUMNAS);
      const cinta = columna === 2 || columna === 3;
      bloque(g, x + columna * BLOQUE, y - (fila + 1) * BLOQUE, cinta ? DORADO : ROSA);
    } else if (i === BLOQUES) {
      const alto = y - FILAS * BLOQUE - BLOQUE;
      bloque(g, x - 3, alto, ROSA, 54);
      bloque(g, x + 16, alto, DORADO, 16);
    } else {
      const base = y - FILAS * BLOQUE - BLOQUE - MONO.length;
      MONO.forEach((fila, py) => {
        [...fila].forEach((p, px) => {
          if (p !== '.') rect(g, x + 13 + px, base + py, 1, 1, DORADO['BCO'.indexOf(p)]);
        });
      });
    }
  }

  // La caja armada hasta ahora, con el mismo borde claro de los personajes
  const MARGEN = 8;
  const armadas = new Map();
  function cajaCon(cantidad) {
    if (!armadas.has(cantidad)) {
      const c = lienzo(COLUMNAS * BLOQUE + MARGEN * 2, 56 + MARGEN);
      const g = c.getContext('2d');
      for (let i = 0; i < cantidad; i++) pieza(g, i, MARGEN, 56);
      armadas.set(cantidad, contorno(contorno(c, '#100d22'), '#fffaf6'));
    }
    return armadas.get(cantidad);
  }

  /* ---------- Lo demás de la obra ---------- */
  function valla(x) {
    rect(contexto, x + 2, SUELO - 14, 2, 14, '#d9c7b8');
    rect(contexto, x + 15, SUELO - 14, 2, 14, '#d9c7b8');
    rect(contexto, x, SUELO - 13, 19, 6, '#ffd35c');
    for (let i = 0; i < 6; i++) {
      for (const inicio of [0, 8, 16]) {
        const px = x + inicio + i - 2;
        const desde = Math.max(x, px);
        const hasta = Math.min(x + 19, px + 4);
        if (hasta > desde) rect(contexto, desde, SUELO - 8 - i, hasta - desde, 1, '#3a1423');
      }
    }
  }

  function andamio(altura) {
    if (altura < 3) return;
    const y = SUELO - altura;
    rect(contexto, 28, y, 2, altura, '#8f6238');
    rect(contexto, 44, y, 2, altura, '#8f6238');
    if (altura > 11) rect(contexto, 28, y + Math.round(altura / 2), 18, 2, '#75502d');
    rect(contexto, 25, y, 24, 3, '#c08a52');
    rect(contexto, 25, y, 24, 1, '#dcab74');
  }

  // Bloques que faltan por poner, en un montoncito que se va acabando
  function montoncito(faltan) {
    const cuantos = Math.min(6, Math.ceil(faltan / 2));
    const lugares = [[106, 1], [115, 1], [124, 1], [110, 2], [119, 2], [115, 3]];
    lugares.slice(0, cuantos).forEach(([x, nivel], i) => {
      rect(contexto, x - 1, SUELO - nivel * 9, 9, 9, '#100d22');
      bloque(contexto, x - 1, SUELO - nivel * 9 + 1, i % 3 === 1 ? DORADO : ROSA);
    });
  }

  function chispas(x, y, desde) {
    if (desde < 0 || desde > 230) return;
    const lejos = 3 + Math.round(desde / 32);
    [[-1, -1], [0, -1.3], [1, -1], [1.3, -0.3], [-1.3, -0.3]].forEach(([dx, dy]) => {
      rect(contexto, Math.round(x + dx * lejos), Math.round(y + dy * lejos), desde < 130 ? 2 : 1, desde < 130 ? 2 : 1, '#ffe7ae');
    });
  }

  /* ---------- Estado ---------- */
  let objetivo = 0; // piezas que deberían estar puestas según lo que falta
  let puestas = 0;
  let cae = 0; // momento en que empezó a caer la pieza actual
  let reposo = 0; // momento en que quedó al día
  let altura = 0; // del andamio

  const alturaPara = (piezas) => Math.max(0, Math.min(FILAS, Math.ceil(piezas / COLUMNAS)) * BLOQUE - 10);

  function piezasPara(segundos) {
    if (segundos <= 10) return CON_MONO;
    if (segundos <= 3600) return CON_TAPA;
    const avance = 1 - segundos / 86400 / DIAS_DE_OBRA;
    return Math.max(COLUMNAS, Math.min(BLOQUES, Math.round(BLOQUES * avance)));
  }

  function dibujar(ahora) {
    const cayendo = puestas < objetivo ? Math.min(1, (ahora - cae) / CAIDA) : null;
    const listo = puestas === CON_MONO;
    const t = ahora - reposo;
    let cuadro;
    let brinco = 0;
    let impacto = -1; // ms desde el último martillazo

    if (quieto) {
      cuadro = listo ? obrero.saludo[0] : obrero.arriba;
    } else if (cayendo != null) {
      cuadro = cayendo > 0.25 && cayendo < 0.85 ? obrero.arriba : obrero.golpe;
      impacto = puestas && cayendo < 0.5 ? cayendo * CAIDA : -1;
    } else if (listo) {
      cuadro = obrero.saludo[Math.floor(t / 160) % 2];
      brinco = Math.round(Math.abs(Math.sin(t / 190)) * 6);
    } else {
      // Siete martillazos, se voltea, saluda y vuelve al trabajo
      const c = t % 7400;
      if (c < GOLPE * 7) {
        const g = c % GOLPE;
        cuadro = g < 360 ? obrero.arriba : obrero.golpe;
        impacto = g - 360;
      } else if (c > 4700 && c < 6300) {
        cuadro = obrero.saludo[Math.floor(c / 190) % 2];
      } else {
        cuadro = c > 6500 && c < 6640 ? obrero.parpadeo : obrero.frente;
      }
    }

    contexto.clearRect(0, 0, ANCHO, ALTO);
    rect(contexto, 0, SUELO, ANCHO, 1, 'rgba(243, 223, 181, 0.45)');
    valla(2);
    montoncito(Math.max(0, BLOQUES - puestas));

    const tiembla = impacto >= 0 && impacto < 80 ? 1 : 0;
    if (puestas) contexto.drawImage(cajaCon(puestas), CAJA_X - MARGEN + tiembla, SUELO - 56);
    if (cayendo != null) pieza(contexto, puestas, CAJA_X, SUELO - Math.round((1 - cayendo ** 2) * 60));

    const piso = Math.round(altura);
    andamio(piso);
    contexto.drawImage(cuadro, EL_X - obrero.margen, SUELO - piso - 31 - obrero.margen - brinco);
    chispas(EL_X + 26, SUELO - piso - 11, impacto);

    if (listo && !quieto) {
      [[46, 24, 0], [104, 20, 350], [100, 44, 700], [62, 8, 500], [90, 10, 150]].forEach(([x, y, desfase]) => {
        const f = ((t + desfase) % 1000) / 1000;
        if (f > 0.6) return;
        const largo = f < 0.2 || f > 0.4 ? 1 : 2;
        rect(contexto, x - largo, y, largo * 2 + 1, 1, '#ffe7ae');
        rect(contexto, x, y - largo, 1, largo * 2 + 1, '#ffe7ae');
      });
    }
  }

  /* ---------- Animación ---------- */
  function avanzar(ahora) {
    if (puestas < objetivo) {
      cae ||= ahora;
      if (ahora - cae >= CAIDA) {
        puestas++;
        cae = ahora;
        reposo = ahora;
      }
    } else {
      cae = 0;
    }
    const falta = alturaPara(Math.max(puestas, 1)) - altura;
    altura += Math.sign(falta) * Math.min(Math.abs(falta), 0.8);
  }

  let ultimo = 0;
  function animar(ahora) {
    if (!canvas.isConnected) return;
    requestAnimationFrame(animar);
    if (ahora - ultimo < 30) return;
    ultimo = ahora;
    avanzar(ahora);
    dibujar(ahora);
  }

  // Cada píxel del dibujo ocupa un número entero de píxeles de la pantalla
  function ajustar() {
    const dpr = window.devicePixelRatio || 1;
    const aumento = Math.max(1, Math.floor((canvas.parentElement.clientWidth * dpr) / ANCHO));
    canvas.style.width = `${(ANCHO * aumento) / dpr}px`;
  }
  ajustar();
  window.addEventListener('resize', ajustar);
  if (!quieto) requestAnimationFrame(animar);

  return (segundos) => {
    const nuevo = piezasPara(segundos);
    if (nuevo === objetivo) return;
    objetivo = nuevo;
    if (!quieto) return;
    puestas = objetivo;
    altura = alturaPara(puestas);
    dibujar(0);
  };
};
