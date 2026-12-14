/* =====================================================================
   Los dos personajes en pixel art, traídos del proyecto YearAgo
   (js/art.js: drawCharacter y drawBoy, vista de frente).
   Cada uno es una lista de cuatro cuadros: quieto, parpadeo y dos de
   saludo. El parpadeo y el saludo de ella se agregaron para esta página,
   igual que el obrero: él mismo con casco y martillo (para js/obra.js).
   ===================================================================== */
window.PERSONAJES = (() => {
  'use strict';

  const ANCHO = 24;
  const ALTO = 32;
  const MARGEN = 1; // espacio para el borde claro que los separa del globo

  const COLORES_EL = { pelo: '#3a2820', piel: '#f3c4a2', buzo: '#1e1c24', lineas: '#d8323f', pantalon: '#17161c', zapatos: '#f4f4f6' };
  const COLORES_ELLA = { pelo: '#2e1d1a', piel: '#c08560', vestido: '#24212b', zapatos: '#f4f4f6', broche: '#f6d27a' };

  /* ---------- Ayudantes de pixel art ---------- */
  function lienzo(ancho, alto) {
    const c = document.createElement('canvas');
    c.width = ancho;
    c.height = alto;
    return c;
  }

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mezclar = (a, b, t) => {
    const [de, hasta] = [rgb(a), rgb(b)];
    return `rgb(${de.map((v, i) => Math.round(v + (hasta[i] - v) * t)).join(',')})`;
  };
  const aclarar = (color, t) => mezclar(color, '#ffffff', t);
  const oscurecer = (color, t) => mezclar(color, '#000000', t);

  // Contorno de 1 px alrededor de la silueta
  function contorno(origen, color) {
    const silueta = lienzo(origen.width, origen.height);
    const s = silueta.getContext('2d');
    s.drawImage(origen, 0, 0);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = color;
    s.fillRect(0, 0, silueta.width, silueta.height);

    const final = lienzo(origen.width, origen.height);
    const g = final.getContext('2d');
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([x, y]) => g.drawImage(silueta, x, y));
    g.drawImage(origen, 0, 0);
    return final;
  }

  /* ---------- Él ---------- */
  function dibujarEl(px, cuadro) {
    const { pelo, piel, buzo, lineas, pantalon, zapatos } = COLORES_EL;
    const pielOscura = oscurecer(piel, 0.14);
    const buzoOscuro = oscurecer(buzo, 0.35);
    const suela = oscurecer(zapatos, 0.22);
    const boca = mezclar(piel, '#7a2c3a', 0.6);
    const rubor = mezclar(piel, '#e2607e', 0.3);
    const ojo = '#1f1720';
    const saludo = cuadro >= 2 ? cuadro - 1 : 0;

    // Zapatos y pantalón
    px(7, 28, 4, 2, zapatos); px(13, 28, 4, 2, zapatos);
    px(7, 30, 4, 1, suela); px(13, 30, 4, 1, suela);
    px(8, 22, 3, 6, pantalon); px(13, 22, 3, 6, pantalon); px(8, 22, 8, 2, pantalon);
    // Buzo negro con líneas rojas
    px(7, 14, 10, 8, buzo); px(7, 21, 10, 2, buzoOscuro); px(7, 14, 1, 7, aclarar(buzo, 0.2));
    px(7, 17, 10, 1, lineas); px(7, 19, 10, 1, lineas);
    px(8, 13, 8, 2, buzoOscuro);
    px(10, 15, 1, 2, '#ececf2'); px(13, 15, 1, 2, '#ececf2');
    // Brazos: el de la derecha es el que saluda
    px(5, 15, 2, 7, buzo); px(5, 15, 1, 7, lineas); px(5, 22, 2, 2, piel);
    if (!saludo) {
      px(17, 15, 2, 7, buzo); px(18, 15, 1, 7, lineas); px(17, 22, 2, 2, piel);
    } else {
      px(17, 14, 2, 3, buzo); px(18, 12, 2, 3, buzo); px(19, 10, 2, 3, buzo);
      px(19, 14, 1, 1, lineas); px(20, 11, 1, 2, lineas);
      px(saludo === 1 ? 20 : 21, saludo === 1 ? 7 : 8, 2, 3, piel);
    }
    // Cabeza y pelo
    px(6, 4, 12, 9, piel); px(7, 13, 10, 1, piel);
    px(5, 8, 1, 2, pielOscura); px(18, 8, 1, 2, pielOscura);
    px(7, 1, 10, 1, pelo); px(6, 2, 12, 3, pelo); px(5, 3, 14, 3, pelo);
    px(6, 6, 4, 1, pelo); px(12, 6, 3, 1, pelo); px(5, 6, 1, 2, pelo); px(18, 6, 1, 2, pelo);
    px(8, 2, 3, 1, aclarar(pelo, 0.18));
    // Cara
    px(8, 7, 2, 1, oscurecer(pelo, 0.3)); px(14, 7, 2, 1, oscurecer(pelo, 0.3));
    if (cuadro === 1) {
      px(8, 10, 2, 1, ojo); px(14, 10, 2, 1, ojo);
    } else {
      px(8, 9, 2, 2, ojo); px(14, 9, 2, 2, ojo);
      px(8, 9, 1, 1, '#ffffff'); px(14, 9, 1, 1, '#ffffff');
    }
    px(7, 11, 1, 1, rubor); px(16, 11, 1, 1, rubor);
    px(10, 11, 1, 1, boca); px(11, 12, 2, 1, boca); px(13, 11, 1, 1, boca);
  }

  /* ---------- Ella ---------- */
  function dibujarElla(px, cuadro) {
    const { pelo, piel, vestido, zapatos, broche } = COLORES_ELLA;
    const peloOscuro = oscurecer(pelo, 0.3);
    const vestidoOscuro = oscurecer(vestido, 0.28);
    const vestidoClaro = aclarar(vestido, 0.22);
    const piernas = oscurecer(piel, 0.08);
    const rubor = mezclar(piel, '#e2607e', 0.45);
    const ojo = '#21161f';
    const saludo = cuadro >= 2 ? cuadro - 1 : 0;

    // Piernas y zapatos
    px(8, 25, 3, 4, piernas); px(8, 29, 3, 2, zapatos);
    px(13, 25, 3, 4, piernas); px(13, 29, 3, 2, zapatos);
    // Brazos: el de la izquierda es el que saluda (se dibuja al final, sobre el pelo)
    if (!saludo) { px(5, 17, 2, 6, vestidoOscuro); px(5, 23, 2, 2, piel); }
    px(17, 17, 2, 6, vestidoOscuro); px(17, 23, 2, 2, piel);
    // Vestido
    px(7, 16, 10, 7, vestido); px(6, 22, 12, 4, vestido); px(6, 25, 12, 1, vestidoOscuro);
    px(7, 16, 1, 7, vestidoClaro); px(6, 22, 1, 3, vestidoClaro); px(7, 16, 10, 1, vestidoClaro);
    px(8, 21, 8, 1, vestidoOscuro);
    px(9, 16, 6, 1, '#f3eeff'); px(11, 17, 2, 1, '#f3eeff');
    px(11, 15, 2, 1, oscurecer(piel, 0.15));
    // Pelo largo detrás de la cabeza
    px(5, 6, 2, 13, pelo); px(17, 6, 2, 13, pelo);
    px(5, 18, 2, 1, peloOscuro); px(17, 18, 2, 1, peloOscuro);
    // Cara, pelo de arriba y flequillo
    px(6, 5, 12, 10, piel); px(7, 15, 10, 1, piel);
    px(8, 2, 8, 1, pelo); px(6, 3, 12, 3, pelo); px(5, 5, 14, 2, pelo);
    px(7, 7, 3, 1, pelo); px(12, 7, 4, 1, pelo); px(6, 7, 1, 3, pelo); px(17, 7, 1, 3, pelo);
    px(8, 3, 3, 1, aclarar(pelo, 0.15));
    // Ojos, mejillas y boca
    if (cuadro === 1) {
      px(8, 12, 2, 1, ojo); px(14, 12, 2, 1, ojo);
    } else {
      px(8, 10, 2, 3, ojo); px(14, 10, 2, 3, ojo);
      px(8, 10, 1, 1, '#ffffff'); px(14, 10, 1, 1, '#ffffff');
    }
    px(7, 13, 2, 1, rubor); px(15, 13, 2, 1, rubor);
    px(11, 14, 2, 1, mezclar(piel, '#7a2c3a', 0.55));
    // Broche dorado
    px(16, 3, 1, 3, broche); px(15, 4, 3, 1, broche);
    if (saludo) {
      px(5, 16, 2, 3, vestidoOscuro); px(4, 14, 2, 3, vestidoOscuro); px(3, 12, 2, 3, vestidoOscuro);
      px(saludo === 1 ? 2 : 1, saludo === 1 ? 9 : 10, 2, 3, piel);
    }
  }

  /* ---------- Él, de obrero ---------- */
  const CASCO = { base: '#f2b632', claro: '#ffd873', oscuro: '#c98a1a' };

  function dibujarObreroFrente(px, cuadro) {
    dibujarEl(px, cuadro);
    px(8, -1, 8, 1, CASCO.base); px(6, 0, 12, 4, CASCO.base);
    px(11, -2, 2, 5, CASCO.claro); px(7, 1, 2, 1, CASCO.claro);
    px(4, 4, 16, 1, CASCO.oscuro); px(4, 3, 16, 1, CASCO.base);
  }

  // De perfil, con el martillo arriba (golpea = false) o dando el golpe
  function dibujarObreroPerfil(px, golpea) {
    const { pelo, piel, buzo, lineas, pantalon, zapatos } = COLORES_EL;
    const buzoOscuro = oscurecer(buzo, 0.35);
    const suela = oscurecer(zapatos, 0.22);
    const ojo = '#1f1720';

    // Zapatos, pantalón y buzo
    px(8, 28, 4, 2, suela); px(8, 30, 4, 1, suela);
    px(11, 28, 5, 2, zapatos); px(11, 30, 5, 1, suela);
    px(9, 22, 3, 6, oscurecer(pantalon, 0.2)); px(11, 22, 3, 6, pantalon);
    px(8, 14, 8, 8, buzo); px(8, 21, 8, 2, buzoOscuro); px(8, 14, 1, 7, aclarar(buzo, 0.2));
    px(8, 17, 8, 1, lineas); px(8, 19, 8, 1, lineas);
    px(7, 12, 4, 4, buzoOscuro);
    // Cabeza, pelo y cara
    px(8, 4, 10, 9, piel); px(9, 13, 7, 1, piel); px(18, 8, 1, 2, piel);
    px(7, 2, 11, 3, pelo); px(6, 3, 5, 6, pelo); px(8, 5, 10, 1, pelo); px(15, 6, 3, 1, pelo);
    px(10, 8, 2, 2, oscurecer(piel, 0.14));
    px(15, 7, 2, 1, oscurecer(pelo, 0.3));
    if (golpea) {
      px(15, 10, 2, 1, ojo); // cierra los ojos con el golpe
    } else {
      px(15, 9, 2, 2, ojo); px(15, 9, 1, 1, '#ffffff');
    }
    px(16, 11, 1, 1, mezclar(piel, '#e2607e', 0.3)); px(16, 12, 2, 1, mezclar(piel, '#7a2c3a', 0.6));
    // Casco
    px(9, -1, 7, 1, CASCO.base); px(7, 0, 11, 4, CASCO.base); px(9, 0, 5, 1, CASCO.claro);
    px(6, 3, 15, 1, CASCO.base); px(6, 4, 15, 1, CASCO.oscuro);
    // Brazo y martillo
    const mango = '#b98252';
    const hierro = '#b9bccb';
    if (golpea) {
      px(11, 15, 3, 3, buzo); px(13, 16, 4, 2, buzo); px(13, 16, 4, 1, lineas);
      px(19, 17, 5, 2, mango); px(17, 16, 2, 3, piel);
      px(24, 14, 4, 7, hierro); px(24, 14, 1, 7, '#e8eaf2'); px(24, 20, 4, 1, '#7f8296');
    } else {
      px(11, 14, 3, 3, buzo); px(14, 13, 3, 3, buzo); px(16, 12, 3, 2, buzo); px(14, 15, 3, 1, lineas);
      px(20, 2, 2, 8, mango); px(19, 9, 3, 3, piel);
      px(17, -2, 8, 4, hierro); px(17, -2, 8, 1, '#e8eaf2'); px(17, 1, 8, 1, '#7f8296');
    }
  }

  function pintar(dibujar, cuadro, margen = MARGEN) {
    const c = lienzo(ANCHO + margen * 2, ALTO + margen * 2);
    const g = c.getContext('2d');
    dibujar((x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(x + margen, y + margen, w, h);
    }, cuadro);
    return contorno(contorno(c, '#100d22'), '#fffaf6');
  }

  const cuadros = (dibujar) => [0, 1, 2, 3].map((cuadro) => pintar(dibujar, cuadro));

  // El casco y el martillo se salen del cuadro normal, por eso llevan más margen
  const MARGEN_OBRERO = 7;
  const obrero = {
    margen: MARGEN_OBRERO,
    arriba: pintar(dibujarObreroPerfil, false, MARGEN_OBRERO),
    golpe: pintar(dibujarObreroPerfil, true, MARGEN_OBRERO),
    frente: pintar(dibujarObreroFrente, 0, MARGEN_OBRERO),
    parpadeo: pintar(dibujarObreroFrente, 1, MARGEN_OBRERO),
    saludo: [2, 3].map((cuadro) => pintar(dibujarObreroFrente, cuadro, MARGEN_OBRERO)),
  };

  function corazon() {
    const colores = { X: '#ff8fb8', H: '#ffd6e6', D: '#d65a86' };
    const c = lienzo(11, 10);
    const g = c.getContext('2d');
    ['.XX...XX.', 'XHHX.XXXX', 'XHXXXXXXX', 'XXXXXXXXX', '.XXXXXXD.', '..XXXXD..', '...XXD...', '....D....'].forEach((fila, y) => {
      [...fila].forEach((p, x) => {
        if (!colores[p]) return;
        g.fillStyle = colores[p];
        g.fillRect(x + 1, y + 1, 1, 1);
      });
    });
    return contorno(c, '#100d22');
  }

  return { el: cuadros(dibujarEl), ella: cuadros(dibujarElla), obrero, corazon: corazon(), contorno, lienzo };
})();
