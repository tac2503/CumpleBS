/* =====================================================================
   Globo terráqueo en pixel art para la sección "Nuestra distancia".
   Se dibuja en un canvas pequeño (unos 200 px) que el navegador agranda
   sin suavizar. El mapa está en js/mapa.js y los personajes en
   js/personajes.js; js/main.js le pasa los lugares desde contenido.js.
   ===================================================================== */
window.crearGlobo = (canvas, { yo, ella, etiquetaYo, etiquetaElla, quieto }) => {
  const RAD = Math.PI / 180;
  const MAPA_ANCHO = 720;
  const MAPA_ALTO = 360;
  const PIXELES = 200; // ancho máximo del dibujo: menos = píxeles más grandes
  const BORDE = 5; // espacio alrededor del globo para el resplandor

  // De noche a día
  const TIERRA = ['#b8698a', '#cf87a0', '#e5a9bb', '#f9d6df'];
  const COSTA = ['#8a4364', '#a35a77', '#bd7790', '#d896aa'];
  const MAR = ['#57183a', '#6e2146', '#882a54', '#a33864'];
  const TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

  const contexto = canvas.getContext('2d');
  const mundo = document.createElement('canvas');
  const tierra = leerMapa(window.MAPA_TIERRA);

  /* ---------- Vista ----------
     El globo solo gira de lado. Se mira un poco desde el sur para que la
     línea entre los dos haga un arco hacia arriba. */
  const lonReposo = (yo.lon + ella.lon) / 2;
  const latVista = (yo.lat + ella.lat) / 2 - 12;
  const senoVista = Math.sin(latVista * RAD);
  const cosenoVista = Math.cos(latVista * RAD);

  let lado = 0; // tamaño del canvas en píxeles del dibujo
  let centro = 0;
  let radio = 0;
  let escala = 1; // píxeles CSS por cada píxel del dibujo
  let imagen;
  let puntos; // píxeles del disco con su fila y columna del mapa ya calculadas
  let esTierra;

  function leerMapa(texto) {
    const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const mapa = new Uint8Array(MAPA_ANCHO * MAPA_ALTO);
    let casilla = 0;
    let valor = 0;
    let largo = 0;
    let bits = 0;
    for (const letra of texto) {
      const n = letras.indexOf(letra);
      largo |= (n & 31) << bits;
      bits += 5;
      if (n & 32) continue;
      mapa.fill(valor, casilla, casilla + largo);
      casilla += largo;
      valor ^= 1;
      largo = 0;
      bits = 0;
    }
    return mapa;
  }

  function ajustar() {
    const dpr = window.devicePixelRatio || 1;
    const disponible = canvas.parentElement.clientWidth * dpr;
    if (!disponible) return;
    // Cada píxel del dibujo ocupa un número entero de píxeles de la pantalla
    const aumento = Math.ceil(disponible / PIXELES);
    const nuevo = Math.floor(disponible / aumento);
    escala = aumento / dpr;
    canvas.style.width = canvas.style.height = `${nuevo * escala}px`;
    if (nuevo === lado) return;

    lado = canvas.width = canvas.height = nuevo;
    centro = lado / 2;
    radio = centro - BORDE;
    imagen = contexto.createImageData(lado, lado);
    esTierra = new Uint8Array(lado * lado);
    puntos = [];
    for (let py = 0; py < lado; py++) {
      for (let px = 0; px < lado; px++) {
        const x = (px + 0.5 - centro) / radio;
        const y = -(py + 0.5 - centro) / radio;
        const resto = 1 - x * x - y * y;
        if (resto < 0) {
          // Resplandor alrededor: no cambia, así que se deja pintado aquí
          const lejos = (Math.sqrt(1 - resto) - 1) * radio;
          const o = (py * lado + px) * 4;
          imagen.data.set([244, 170, 195, lejos < 1 ? 170 : lejos < 2.5 ? 70 : lejos < 4 ? 28 : 0], o);
          continue;
        }
        const z = Math.sqrt(resto);
        const lat = Math.asin(y * cosenoVista + z * senoVista) / RAD;
        const lon = Math.atan2(x, z * cosenoVista - y * senoVista) / RAD;
        puntos.push({
          i: py * lado + px,
          fila: Math.min(MAPA_ALTO - 1, Math.floor((90 - lat) * 2)) * MAPA_ANCHO,
          columna: (lon + 180) * 2,
          x,
          y,
          z,
          trama: TRAMA[(py % 4) * 4 + (px % 4)],
        });
      }
    }
  }

  // Vector de un lugar visto desde el frente: x a la derecha, y arriba, z hacia quien mira
  function vector(lat, lon, giro) {
    const s = Math.sin(lat * RAD);
    const c = Math.cos(lat * RAD);
    const l = (lon - giro) * RAD;
    return [c * Math.sin(l), s * cosenoVista - c * Math.cos(l) * senoVista, s * senoVista + c * Math.cos(l) * cosenoVista];
  }

  const enPantalla = ([x, y, z], altura = 1) => ({
    x: centro + x * radio * altura,
    y: centro - y * radio * altura,
    z,
  });

  // Lugar donde el sol está justo encima en este momento
  function sol(giro) {
    const ahora = new Date();
    const dia = (Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate()) - Date.UTC(ahora.getUTCFullYear(), 0, 1)) / 864e5;
    const hora = ahora.getUTCHours() + ahora.getUTCMinutes() / 60;
    return vector(-23.44 * Math.cos((2 * Math.PI * (dia + 10)) / 365.25), (12 - hora) * 15, giro);
  }

  const aNumeros = (tonos) => tonos.map((t) => [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16)));
  const tonos = { tierra: aNumeros(TIERRA), costa: aNumeros(COSTA), mar: aNumeros(MAR) };

  function dibujarMundo(giro) {
    const [sx, sy, sz] = sol(giro);
    const corrido = (((giro * 2) % MAPA_ANCHO) + MAPA_ANCHO) % MAPA_ANCHO;
    for (const p of puntos) esTierra[p.i] = tierra[p.fila + (Math.floor(p.columna + corrido) % MAPA_ANCHO)];
    const { data } = imagen;
    for (const p of puntos) {
      const luz = p.x * sx + p.y * sy + p.z * sz;
      const nivel = Math.floor(Math.min(1, Math.max(0, (luz + 0.12) / 0.4)) * 2.99 + p.trama * 0.99);
      const paleta = !esTierra[p.i] ? tonos.mar : esTierra[p.i + lado] ? tonos.tierra : tonos.costa;
      const tono = paleta[Math.min(3, nivel)];
      const o = p.i * 4;
      data[o] = tono[0];
      data[o + 1] = tono[1];
      data[o + 2] = tono[2];
      data[o + 3] = 255;
    }
    // putImageData borra lo que haya debajo, así que el mundo pasa por un canvas aparte
    mundo.width = mundo.height = lado;
    mundo.getContext('2d').putImageData(imagen, 0, 0);
    contexto.drawImage(mundo, 0, 0);
  }

  /* ---------- La línea entre los dos ---------- */
  function puntoLinea(a, b, t) {
    const angulo = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    const s = Math.sin(angulo) || 1;
    const pa = Math.sin((1 - t) * angulo) / s;
    const pb = Math.sin(t * angulo) / s;
    return enPantalla([0, 1, 2].map((i) => a[i] * pa + b[i] * pb), 1 + Math.sin(Math.PI * t) * 0.55);
  }

  function dibujarLinea(a, b, hasta, tiempo, alFrente) {
    const pasos = Math.round(radio * 1.5);
    const corre = Math.floor(tiempo / 110);
    for (let i = 0; i <= pasos * hasta; i++) {
      // Rayitas que avanzan de él hacia ella
      if ((((i - corre) % 8) + 8) % 8 > 3) continue;
      const p = puntoLinea(a, b, i / pasos);
      if (p.z > 0 !== alFrente) continue;
      contexto.fillStyle = 'rgba(28, 5, 16, 0.55)';
      contexto.fillRect(Math.round(p.x), Math.round(p.y) + 1, 2, 2);
      contexto.fillStyle = '#ffe3a6';
      contexto.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
  }

  /* ---------- Personajes ---------- */
  const { el: cuadrosEl, ella: cuadrosElla, corazon } = window.PERSONAJES;

  const acotar = (v) => Math.min(1, Math.max(0, v));
  const tramo = (t, inicio, dura) => acotar((t - inicio) / dura);
  const salto = (t, inicio) => Math.round(Math.sin(tramo(t, inicio, 420) * Math.PI) * 5 + Math.sin(tramo(t, inicio + 420, 300) * Math.PI) * 2);

  function dibujarPersonaje(cuadros, cuadro, pie, altura) {
    const sprite = cuadros[cuadro];
    const x = Math.round(pie.x);
    const y = Math.round(pie.y);
    contexto.fillStyle = 'rgba(28, 5, 16, 0.4)';
    const sombra = 14 - Math.min(8, Math.round(altura / 3));
    contexto.fillRect(x - sombra / 2, y - 1, sombra, 2);
    contexto.drawImage(sprite, x - sprite.width / 2, y - sprite.height + 2 - altura);
  }

  /* ---------- Guion ----------
     Entrada: el mundo gira y frena, caen los dos, la línea va de él a ella.
     Después se repite un ciclo en el que se mandan un corazón. */
  const FRENA = 2600;
  const CAE_EL = 2300;
  const CAE_ELLA = 2700;
  const SALE_LINEA = 3300;
  const CICLO = 9600;
  const EMPIEZA_CICLO = 4700;

  function escena(tiempo) {
    const t = quieto ? EMPIEZA_CICLO + 2100 : tiempo;
    const c = t < EMPIEZA_CICLO ? -1 : (t - EMPIEZA_CICLO) % CICLO;
    const cuadro = (saluda, desfase) => {
      if (saluda) return 2 + (Math.floor(t / 190) % 2);
      return !quieto && (t + desfase) % 3700 < 130 ? 1 : 0;
    };
    const caida = (inicio) => Math.round((1 - tramo(t, inicio, 420)) ** 2 * 70) + salto(t, inicio + 420);
    return {
      giro: (1 - tramo(t, 0, FRENA)) ** 3 * 300 + (quieto ? 0 : Math.sin(t / 2400) * 4),
      el: { visible: t >= CAE_EL, altura: caida(CAE_EL) + salto(c, 7900), cuadro: cuadro(c >= 0 && c < 1500, 0) },
      ella: { visible: t >= CAE_ELLA, altura: caida(CAE_ELLA) + salto(c, 3300), cuadro: cuadro(c >= 4300 && c < 5900, 1500) },
      linea: tramo(t, SALE_LINEA, 1200),
      corazon: c >= 500 && c < 3400 ? tramo(c, 500, 2800) : c >= 5100 && c < 8000 ? 1 - tramo(c, 5100, 2800) : null,
    };
  }

  function ubicarEtiqueta(etiqueta, pie, visible) {
    etiqueta.classList.toggle('visible', visible && pie.z > 0.25);
    etiqueta.style.transform = `translate(${Math.round(pie.x * escala)}px, ${Math.round((pie.y + 3) * escala)}px) translateX(-50%)`;
  }

  function dibujar(tiempo) {
    if (!lado) return;
    const e = escena(tiempo);
    const giro = lonReposo + e.giro - arrastre.giro;
    const a = vector(yo.lat, yo.lon, giro);
    const b = vector(ella.lat, ella.lon, giro);
    const pieEl = enPantalla(a);
    const pieElla = enPantalla(b);

    // Lo que queda detrás del mundo se pinta antes que él
    const capa = (alFrente) => {
      if (e.linea) dibujarLinea(a, b, e.linea, quieto ? 0 : tiempo, alFrente);
      if (e.el.visible && pieEl.z > 0 === alFrente) dibujarPersonaje(cuadrosEl, e.el.cuadro, pieEl, e.el.altura);
      if (e.ella.visible && pieElla.z > 0 === alFrente) dibujarPersonaje(cuadrosElla, e.ella.cuadro, pieElla, e.ella.altura);
      if (e.corazon == null) return;
      const p = puntoLinea(a, b, e.corazon);
      if (p.z > 0 === alFrente) contexto.drawImage(corazon, Math.round(p.x) - 5, Math.round(p.y) - 6);
    };

    contexto.clearRect(0, 0, lado, lado);
    capa(false);
    dibujarMundo(giro);
    capa(true);
    ubicarEtiqueta(etiquetaYo, pieEl, e.linea > 0);
    ubicarEtiqueta(etiquetaElla, pieElla, e.linea > 0);
  }

  /* ---------- Girarlo con el dedo o el mouse ----------
     Al soltarlo sigue un poco por inercia y luego vuelve solo a su lugar. */
  const arrastre = { giro: 0, velocidad: 0, activo: false, x: 0, soltado: 0 };

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    canvas.setPointerCapture(e.pointerId);
    Object.assign(arrastre, { activo: true, x: e.clientX, velocidad: 0 });
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!arrastre.activo) return;
    const grados = (e.clientX - arrastre.x) / (radio * escala) / RAD;
    arrastre.x = e.clientX;
    arrastre.giro += grados;
    arrastre.velocidad = arrastre.velocidad * 0.6 + grados * 0.4;
    if (quieto) dibujar(0);
  });
  const soltar = () => {
    if (!arrastre.activo) return;
    arrastre.activo = false;
    arrastre.soltado = performance.now();
    arrastre.giro = ((((arrastre.giro + 180) % 360) + 360) % 360) - 180;
    if (!quieto) return;
    arrastre.giro = 0;
    dibujar(0);
  };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);

  function inercia(ahora) {
    if (arrastre.activo) return;
    arrastre.giro += arrastre.velocidad;
    arrastre.velocidad *= 0.9;
    if (ahora - arrastre.soltado > 1300) arrastre.giro *= 0.9;
  }

  /* ---------- Animación ---------- */
  let inicio = null;
  let ultimo = 0;
  let cuadroPedido = 0;

  function animar(ahora) {
    cuadroPedido = requestAnimationFrame(animar);
    if (ahora - ultimo < 30) return; // 30 cuadros por segundo bastan para pixel art
    ultimo = ahora;
    inicio ??= ahora;
    inercia(ahora);
    dibujar(ahora - inicio);
  }

  ajustar();
  new ResizeObserver(() => {
    ajustar();
    dibujar(quieto || inicio == null ? 0 : performance.now() - inicio);
  }).observe(canvas.parentElement);

  if (quieto) {
    dibujar(0);
    setInterval(() => dibujar(0), 60000);
    return;
  }
  // Solo trabaja mientras se ve, y la entrada espera a que ella llegue a la sección
  new IntersectionObserver(
    ([entrada]) => {
      cancelAnimationFrame(cuadroPedido);
      if (entrada.intersectionRatio >= 0.35 || (entrada.isIntersecting && inicio != null)) {
        cuadroPedido = requestAnimationFrame(animar);
      }
    },
    { threshold: [0, 0.35] }
  ).observe(canvas);
};
