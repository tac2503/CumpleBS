/* =====================================================================
   Cumpleaños de Brianna — interacción
   El contenido viene de js/contenido.js (window.CONTENIDO).
   ===================================================================== */
(() => {
  'use strict';

  const C = window.CONTENIDO || {};
  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function crear(tag, clase, texto) {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  }

  /* ---------- Textos simples (atributo data-contenido="ruta.al.texto") ---------- */
  function pintarTextos() {
    $$('[data-contenido]').forEach((el) => {
      const valor = el.dataset.contenido
        .split('.')
        .reduce((obj, clave) => (obj == null ? undefined : obj[clave]), C);
      if (typeof valor === 'string') el.textContent = valor;
    });
  }

  /* ---------- Corazones flotantes de la portada ---------- */
  function crearCorazones() {
    if (reducirMovimiento) return;
    const contenedor = $('.corazones');
    const cantidad = window.innerWidth < 600 ? 14 : 24;
    for (let i = 0; i < cantidad; i++) {
      const c = crear('span', 'corazon-flotante', Math.random() < 0.8 ? '♥' : '✦');
      c.style.setProperty('--x', `${Math.random() * 100}%`);
      c.style.setProperty('--tam', `${0.7 + Math.random() * 1.6}rem`);
      c.style.setProperty('--dur', `${11 + Math.random() * 12}s`);
      c.style.setProperty('--retraso', `${-Math.random() * 22}s`);
      c.style.setProperty('--giro', `${-50 + Math.random() * 100}deg`);
      c.style.setProperty('--deriva', `${-40 + Math.random() * 80}px`);
      c.style.setProperty('--op', `${0.25 + Math.random() * 0.45}`);
      contenedor.append(c);
    }
  }

  /* ---------- Navegación ---------- */
  function iniciarNav() {
    const nav = $('.nav');
    const boton = $('.nav-menu-boton');
    const enlaces = $('.nav-enlaces');

    const conFondo = () => nav.classList.toggle('con-fondo', window.scrollY > 40);
    conFondo();
    window.addEventListener('scroll', conFondo, { passive: true });

    const cerrarMenu = () => {
      enlaces.classList.remove('abierto');
      boton.setAttribute('aria-expanded', 'false');
      boton.setAttribute('aria-label', 'Abrir menú');
    };

    boton.addEventListener('click', () => {
      const abierto = enlaces.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', String(abierto));
      boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    });
    $$('a', enlaces).forEach((a) => a.addEventListener('click', cerrarMenu));
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target)) cerrarMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') cerrarMenu();
    });

    // Resalta la sección visible
    if ('IntersectionObserver' in window) {
      const links = $$('a', enlaces);
      const observador = new IntersectionObserver(
        (entradas) => {
          entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            links.forEach((a) =>
              a.classList.toggle('activo', a.getAttribute('href') === `#${entrada.target.id}`)
            );
          });
        },
        { rootMargin: '-45% 0px -50% 0px' }
      );
      $$('#inicio, main section[id]').forEach((s) => observador.observe(s));
    }
  }

  /* ---------- Aparición al hacer scroll ---------- */
  function iniciarApariciones() {
    const elementos = $$('.aparecer');
    if (!('IntersectionObserver' in window) || reducirMovimiento) {
      elementos.forEach((el) => el.classList.add('visible'));
      return;
    }
    const observador = new IntersectionObserver(
      (entradas, obs) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('visible');
            obs.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    elementos.forEach((el) => observador.observe(el));
  }

  /* ---------- Visor de fotos ---------- */
  const visor = $('#visor');

  function abrirVisor(src, texto) {
    if (!visor || typeof visor.showModal !== 'function') {
      window.open(src, '_blank', 'noopener');
      return;
    }
    $('img', visor).src = src;
    $('img', visor).alt = texto;
    $('.visor-texto', visor).textContent = texto;
    visor.showModal();
  }

  function iniciarVisor() {
    if (!visor) return;
    $('.visor-cerrar', visor).addEventListener('click', () => visor.close());
    // Cerrar al tocar fuera de la foto
    visor.addEventListener('click', (e) => {
      if (e.target === visor) visor.close();
    });
  }

  /* ---------- Línea del tiempo ---------- */
  function crearMedia(momento) {
    const conEmoji = () => {
      const d = crear('div', 'lt-imagen', momento.emoji || '♥');
      d.setAttribute('aria-hidden', 'true');
      return d;
    };
    if (!momento.imagen) return conEmoji();

    const boton = crear('button', 'lt-imagen');
    boton.type = 'button';
    boton.setAttribute('aria-label', `Ver foto: ${momento.titulo}`);
    const img = crear('img');
    img.src = momento.imagen;
    img.alt = momento.titulo || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    // Si la ruta de la foto está mal, se muestra el emoji en su lugar
    img.addEventListener('error', () => boton.replaceWith(conEmoji()), { once: true });
    boton.append(img);
    boton.addEventListener('click', () => abrirVisor(momento.imagen, momento.titulo || ''));
    return boton;
  }

  function pintarLineaTiempo() {
    const lista = $('#ltLista');
    const momentos = Array.isArray(C.momentos) ? C.momentos : [];

    momentos.forEach((m) => {
      const li = crear('li', 'lt-momento');
      const punto = crear('span', 'lt-punto');
      punto.setAttribute('aria-hidden', 'true');

      const tarjeta = crear('article', 'lt-tarjeta');
      const cuerpo = crear('div', 'lt-cuerpo');
      if (m.fecha) cuerpo.append(crear('span', 'lt-fecha', m.fecha));
      cuerpo.append(crear('h3', 'lt-titulo', m.titulo || ''));
      if (m.descripcion) cuerpo.append(crear('p', 'lt-descripcion', m.descripcion));
      tarjeta.append(crearMedia(m), cuerpo);

      li.append(punto, tarjeta);
      lista.append(li);
    });

    const fin = C.finalLineaTiempo;
    if (fin) {
      const li = crear('li', 'lt-momento lt-momento--final');
      const punto = crear('span', 'lt-punto lt-punto--corazon', '♥');
      punto.setAttribute('aria-hidden', 'true');
      const tarjeta = crear('article', 'lt-tarjeta');
      if (fin.emoji) {
        const e = crear('div', 'lt-final-emoji', fin.emoji);
        e.setAttribute('aria-hidden', 'true');
        tarjeta.append(e);
      }
      tarjeta.append(crear('h3', 'lt-titulo', fin.titulo || ''));
      if (fin.descripcion) tarjeta.append(crear('p', 'lt-descripcion', fin.descripcion));
      li.append(punto, tarjeta);
      lista.append(li);
    }
  }

  function iniciarLineaTiempo() {
    const boton = $('#ltBoton');
    const contenedor = $('#ltContenedor');
    const pista = $('#ltPista');
    const barra = $('.lt-progreso span');
    const [flechaAtras, flechaAdelante] = $$('.lt-flecha');

    /* Abrir / cerrar */
    boton.addEventListener('click', () => {
      const abierta = contenedor.classList.toggle('abierta');
      contenedor.inert = !abierta;
      boton.setAttribute('aria-expanded', String(abierta));
      $('.boton-texto', boton).textContent = abierta ? 'Cerrar nuestra historia' : 'Abrir nuestra historia';
      if (abierta) {
        pista.scrollLeft = 0;
        actualizarProgreso();
        setTimeout(
          () => contenedor.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'nearest' }),
          reducirMovimiento ? 0 : 650
        );
      }
    });

    /* Progreso y flechas */
    function actualizarProgreso() {
      const max = pista.scrollWidth - pista.clientWidth;
      const p = max > 0 ? pista.scrollLeft / max : 0;
      barra.style.width = `${Math.max(0, Math.min(1, p)) * 100}%`;
      flechaAtras.disabled = pista.scrollLeft <= 2;
      flechaAdelante.disabled = pista.scrollLeft >= max - 2;
    }
    pista.addEventListener('scroll', actualizarProgreso, { passive: true });
    window.addEventListener('resize', actualizarProgreso);

    function irA(direccion) {
      const items = $$('.lt-momento', pista);
      const caja = pista.getBoundingClientRect();
      const centro = caja.left + caja.width / 2;
      // Momento más cercano al centro de la pista
      let actual = 0;
      let menor = Infinity;
      items.forEach((item, i) => {
        const r = item.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - centro);
        if (d < menor) {
          menor = d;
          actual = i;
        }
      });
      const destino = items[Math.max(0, Math.min(items.length - 1, actual + direccion))];
      const r = destino.getBoundingClientRect();
      pista.scrollTo({
        left: pista.scrollLeft + (r.left + r.width / 2 - centro),
        behavior: reducirMovimiento ? 'auto' : 'smooth',
      });
    }
    flechaAtras.addEventListener('click', () => irA(-1));
    flechaAdelante.addEventListener('click', () => irA(1));

    /* Arrastrar con el mouse (en pantallas táctiles el desplazamiento es nativo) */
    let arrastrando = false;
    let huboArrastre = false;
    let inicioX = 0;
    let scrollInicial = 0;
    let ultimoX = 0;
    let ultimoT = 0;
    let velocidad = 0;
    let inercia = 0;

    pista.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      cancelAnimationFrame(inercia);
      arrastrando = true;
      huboArrastre = false;
      inicioX = ultimoX = e.clientX;
      ultimoT = performance.now();
      scrollInicial = pista.scrollLeft;
      velocidad = 0;
    });

    pista.addEventListener('pointermove', (e) => {
      if (!arrastrando) return;
      const dx = e.clientX - inicioX;
      if (!huboArrastre && Math.abs(dx) > 5) {
        huboArrastre = true;
        pista.classList.add('arrastrando');
        pista.setPointerCapture(e.pointerId);
      }
      if (!huboArrastre) return;
      e.preventDefault();
      pista.scrollLeft = scrollInicial - dx;
      const ahora = performance.now();
      const dt = ahora - ultimoT;
      if (dt > 0) velocidad = 0.8 * ((e.clientX - ultimoX) / dt) + 0.2 * velocidad;
      ultimoX = e.clientX;
      ultimoT = ahora;
    });

    function soltar() {
      if (!arrastrando) return;
      arrastrando = false;
      if (!huboArrastre) return;
      // El clic que sigue al arrastre se ignora (ver abajo); luego se rearma
      setTimeout(() => {
        huboArrastre = false;
      }, 0);
      // Pequeña inercia al soltar
      let v = performance.now() - ultimoT > 80 ? 0 : velocidad * 16;
      const paso = () => {
        if (Math.abs(v) < 0.5 || reducirMovimiento) {
          pista.classList.remove('arrastrando');
          return;
        }
        pista.scrollLeft -= v;
        v *= 0.94;
        inercia = requestAnimationFrame(paso);
      };
      paso();
    }
    pista.addEventListener('pointerup', soltar);
    pista.addEventListener('pointercancel', soltar);
    pista.addEventListener('lostpointercapture', soltar);

    // Si hubo arrastre, el clic final no debe abrir fotos
    pista.addEventListener(
      'click',
      (e) => {
        if (huboArrastre) {
          e.preventDefault();
          e.stopPropagation();
          huboArrastre = false;
        }
      },
      true
    );

    /* Rueda del mouse: mueve la línea horizontalmente hasta llegar a un extremo */
    pista.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
        const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
        const max = pista.scrollWidth - pista.clientWidth;
        const puede = delta > 0 ? pista.scrollLeft < max - 1 : pista.scrollLeft > 1;
        if (!puede) return;
        e.preventDefault();
        cancelAnimationFrame(inercia);
        pista.classList.add('arrastrando'); // desactiva el snap mientras gira la rueda
        pista.scrollLeft += delta;
        clearTimeout(pista._ruedaFin);
        pista._ruedaFin = setTimeout(() => pista.classList.remove('arrastrando'), 160);
      },
      { passive: false }
    );

    actualizarProgreso();
  }

  /* ---------- Carta ---------- */
  function pintarCarta() {
    const cuerpo = $('#cartaCuerpo');
    const parrafos = (C.carta && C.carta.parrafos) || [];
    parrafos.forEach((texto) => cuerpo.append(crear('p', null, texto)));
  }

  function iniciarCarta() {
    const zona = $('#sobreZona');
    const sobre = $('#sobre');
    const carta = $('#cartaPapel');
    const cerrar = $('#cartaCerrar');
    const seccion = $('#carta');
    let temporizador;

    sobre.addEventListener('click', () => {
      if (sobre.classList.contains('abierto')) return;
      sobre.classList.add('abierto');
      temporizador = setTimeout(() => {
        zona.hidden = true;
        carta.hidden = false;
        // Forzar un reflow para que la transición de entrada se vea
        void carta.offsetWidth;
        carta.classList.add('visible');
        seccion.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
        carta.focus({ preventScroll: true });
      }, reducirMovimiento ? 0 : 1500);
    });

    cerrar.addEventListener('click', () => {
      clearTimeout(temporizador);
      carta.classList.remove('visible');
      carta.hidden = true;
      sobre.classList.remove('abierto');
      zona.hidden = false;
      seccion.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
      sobre.focus({ preventScroll: true });
    });
  }

  /* ---------- Razones ----------
     Grilla de corazones numerados + tarjeta destacada con la razón elegida.
     Las razones descubiertas se guardan en el navegador (localStorage) para
     poder seguir otro día sin perder el avance. */
  function iniciarRazones() {
    const razones = Array.isArray(C.razones) ? C.razones : [];
    const total = razones.length;
    const grid = $('#razonesGrid');
    const tarjeta = $('#razonDestacada');
    const numero = $('#razonNumero');
    const texto = $('#razonTexto');
    const contador = $('#razonesContador');
    const barra = $('.razones-barra span');
    const final = $('#razonesFinal');
    const reiniciar = $('#razonesReiniciar');
    const azar = $('#razonAzar');
    const CLAVE = 'cumpleBS-razones-vistas';

    $('#razonesCantidad').textContent = total;
    // 100 razones → 10 columnas; con menos razones la grilla se ajusta sola
    grid.style.setProperty('--columnas', Math.min(10, Math.max(3, Math.ceil(Math.sqrt(total)))));

    const leer = () => {
      try {
        const guardadas = JSON.parse(localStorage.getItem(CLAVE));
        return Array.isArray(guardadas) ? guardadas.filter((i) => Number.isInteger(i) && i >= 0 && i < total) : [];
      } catch {
        return [];
      }
    };
    const guardar = () => {
      try {
        localStorage.setItem(CLAVE, JSON.stringify([...vistas]));
      } catch {
        /* sin almacenamiento disponible: el avance solo dura esta visita */
      }
    };

    const vistas = new Set(leer());
    let activa = -1;

    const reproducir = (el, clase) => {
      el.classList.remove(clase);
      void el.offsetWidth; // reinicia la animación
      el.classList.add(clase);
    };

    const fichas = razones.map((_, i) => {
      const ficha = crear('button', 'razon-ficha');
      ficha.type = 'button';
      ficha.append(crear('span', 'razon-ficha-numero', String(i + 1)));
      ficha.addEventListener('click', () => mostrar(i));
      ficha.addEventListener('animationend', () => ficha.classList.remove('recien'));
      grid.append(ficha);
      return ficha;
    });

    function marcar(i) {
      const vista = vistas.has(i);
      fichas[i].classList.toggle('vista', vista);
      fichas[i].setAttribute('aria-label', `Razón ${i + 1}${vista ? ', descubierta' : ''}`);
    }

    function mensajeInicial() {
      numero.textContent = 'Por qué te quiero';
      texto.textContent =
        vistas.size === 0
          ? 'Toca cualquier corazón para descubrir una razón.'
          : vistas.size === total
            ? 'Ya las descubriste todas. Toca cualquier corazón para volver a leerla.'
            : `Ya descubriste ${vistas.size}. Toca otro corazón para seguir.`;
    }

    function actualizarContador() {
      const n = vistas.size;
      contador.textContent = n === total && total > 0 ? '¡Todas! ♥' : `${n} / ${total}`;
      contador.setAttribute('aria-label', `${n} de ${total} descubiertas`);
      barra.style.width = total ? `${(n / total) * 100}%` : '0%';
      reiniciar.hidden = n === 0;
      azar.textContent = n === total ? 'Releer una' : 'Una al azar';
    }

    function mostrar(i) {
      if (activa >= 0) {
        fichas[activa].classList.remove('activa');
        fichas[activa].removeAttribute('aria-current');
      }
      activa = i;
      fichas[i].classList.add('activa');
      fichas[i].setAttribute('aria-current', 'true');

      numero.textContent = `Razón #${i + 1}`;
      texto.textContent = razones[i];
      reproducir(tarjeta, 'cambiando');

      if (vistas.has(i)) return;
      vistas.add(i);
      guardar();
      marcar(i);
      reproducir(fichas[i], 'recien');
      actualizarContador();

      if (vistas.size === total) {
        setTimeout(() => {
          final.hidden = false;
          confeti.lanzar(180);
        }, reducirMovimiento ? 0 : 700);
      }
    }

    azar.addEventListener('click', () => {
      const indices = razones.map((_, i) => i);
      let opciones = indices.filter((i) => !vistas.has(i));
      if (!opciones.length) opciones = indices.filter((i) => i !== activa);
      if (!opciones.length) return;
      mostrar(opciones[Math.floor(Math.random() * opciones.length)]);
    });

    reiniciar.addEventListener('click', () => {
      if (!window.confirm('¿Ocultar todas las razones descubiertas y empezar de nuevo?')) return;
      vistas.clear();
      guardar();
      if (activa >= 0) {
        fichas[activa].classList.remove('activa');
        fichas[activa].removeAttribute('aria-current');
        activa = -1;
      }
      fichas.forEach((_, i) => marcar(i));
      final.hidden = true;
      mensajeInicial();
      actualizarContador();
      tarjeta.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'center' });
    });

    fichas.forEach((_, i) => marcar(i));
    final.hidden = !(total > 0 && vistas.size === total);
    mensajeInicial();
    actualizarContador();
  }

  /* ---------- Confeti ---------- */
  const confeti = (() => {
    const canvas = $('#confeti');
    const ctx = canvas && canvas.getContext('2d');
    const colores = ['#f4bfcf', '#e27396', '#d4af72', '#f3dfb5', '#8f2550', '#ffffff'];
    let particulas = [];
    let ancho = 0;
    let alto = 0;
    let animando = false;

    function ajustar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = window.innerWidth;
      alto = window.innerHeight;
      canvas.width = ancho * dpr;
      canvas.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function paso() {
      ctx.clearRect(0, 0, ancho, alto);
      particulas.forEach((p) => {
        p.fase += 0.05;
        p.x += p.vx + Math.sin(p.fase) * 0.9;
        p.y += p.vy;
        p.giro += p.vg;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.giro * Math.PI) / 180);
        ctx.fillStyle = p.color;
        if (p.corazon) {
          ctx.font = `${p.tam * 2}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('♥', 0, 0);
        } else {
          ctx.scale(1, Math.cos(p.fase * 1.5)); // efecto de papel girando
          ctx.fillRect(-p.tam / 2, -p.tam * 0.35, p.tam, p.tam * 0.7);
        }
        ctx.restore();
      });
      particulas = particulas.filter((p) => p.y < alto + 40);
      if (particulas.length) {
        requestAnimationFrame(paso);
      } else {
        animando = false;
        ctx.clearRect(0, 0, ancho, alto);
      }
    }

    function lanzar(cantidad = 150) {
      if (!ctx || reducirMovimiento) return;
      ajustar();
      const n = window.innerWidth < 600 ? Math.round(cantidad * 0.6) : cantidad;
      for (let i = 0; i < n; i++) {
        particulas.push({
          x: Math.random() * ancho,
          y: -20 - Math.random() * alto * 0.6,
          tam: 7 + Math.random() * 7,
          vx: -0.8 + Math.random() * 1.6,
          vy: 2 + Math.random() * 3,
          giro: Math.random() * 360,
          vg: -5 + Math.random() * 10,
          fase: Math.random() * Math.PI * 2,
          color: colores[Math.floor(Math.random() * colores.length)],
          corazon: Math.random() < 0.25,
        });
      }
      if (!animando) {
        animando = true;
        requestAnimationFrame(paso);
      }
    }

    return { lanzar };
  })();

  /* ---------- Arranque ---------- */
  pintarTextos();
  crearCorazones();
  iniciarNav();
  pintarLineaTiempo();
  iniciarLineaTiempo();
  iniciarVisor();
  pintarCarta();
  iniciarCarta();
  iniciarRazones();
  iniciarApariciones();

  $('#botonSorpresa').addEventListener('click', () => confeti.lanzar(120));
  window.addEventListener('load', () => setTimeout(() => confeti.lanzar(140), 600));
})();
