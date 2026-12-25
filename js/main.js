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

  // Listas guardadas en el navegador, para no perder el avance al recargar
  const memoria = (clave) => ({
    leer() {
      try {
        const guardado = JSON.parse(localStorage.getItem(clave));
        return Array.isArray(guardado) ? guardado : [];
      } catch {
        return [];
      }
    },
    guardar(lista) {
      try {
        localStorage.setItem(clave, JSON.stringify([...lista]));
      } catch {
        /* sin almacenamiento disponible: el avance solo dura esta visita */
      }
    },
  });

  // Una sección sin contenido desaparece junto con su enlace del menú
  function ocultarSeccion(id) {
    $(`#${id}`).hidden = true;
    $(`.nav-enlaces a[href="#${id}"]`).parentElement.hidden = true;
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

  /* ---------- Hora real ----------
     Cambiar el reloj del celular no adelanta nada: la hora viene de GitHub (la
     cabecera Date de sus respuestas) y avanza con performance.now(), que no
     depende de ese reloj. */
  const horaReal = (() => {
    // Abierta como archivo en el computador no hay servidor a quién preguntarle
    const sinServidor = location.protocol === 'file:';
    let base = null;

    return {
      // Milisegundos, o null si todavía no se ha podido confirmar
      ahora() {
        if (sinServidor) return Date.now();
        return base == null ? null : base + performance.now();
      },
      async consultar() {
        if (sinServidor) return true;
        const control = new AbortController();
        const limite = setTimeout(() => control.abort(), 8000);
        try {
          const respuesta = await fetch(location.pathname, {
            method: 'HEAD',
            cache: 'no-store',
            signal: control.signal,
          });
          // La cabecera viene sin fracciones: medio segundo más es lo más cercano
          const hora = Date.parse(respuesta.headers.get('Date')) + 500 || Date.now();
          const nueva = hora - performance.now();
          if (base == null || Math.abs(nueva - base) > 1500) base = nueva;
          return true;
        } catch {
          return false;
        } finally {
          clearTimeout(limite);
        }
      },
    };
  })();

  /* ---------- Cuenta regresiva ----------
     El <head> ya tapó la página (clase en-espera). Mientras tanto nada de ella
     arranca; cuando la hora real llega a la de apertura se llama a abrir(). */
  function iniciarEspera(abrir) {
    const raiz = document.documentElement;
    const zona = $('#espera');
    if (!raiz.classList.contains('en-espera')) {
      zona.remove();
      abrir();
      return;
    }

    crearCorazones($('.corazones', zona));
    const meta = Date.parse(C.espera.abre);
    const numeros = $$('[data-unidad]', zona);
    let reloj;
    let abierta = false;

    // Es solo un adorno: si falla, la cuenta sigue y la página se abre igual
    let avanzarObra = () => {};
    try {
      avanzarObra = window.crearObra($('#obra'), { quieto: reducirMovimiento });
    } catch (error) {
      console.error(error);
    }

    const contar = () => {
      if (abierta) return;
      // Sin confirmar se muestra la cuenta del celular, pero nunca se abre con ella
      const confirmada = horaReal.ahora();
      const faltan = Math.max(0, Math.ceil((meta - (confirmada ?? Date.now())) / 1000));
      if (!faltan && confirmada != null) {
        destapar();
        return;
      }
      let resto = faltan;
      numeros.forEach((el) => {
        const unidad = Number(el.dataset.unidad);
        const valor = Math.floor(resto / unidad);
        resto %= unidad;
        el.textContent = unidad === 86400 ? valor : String(valor).padStart(2, '0');
        // Al final quedan solo los minutos, y después solo los segundos
        el.parentElement.hidden = unidad > 1 && faltan < unidad;
      });
      zona.classList.toggle('sin-hora', !faltan);
      zona.classList.remove('comprobando');
      avanzarObra(confirmada == null ? Math.max(faltan, 11) : faltan);
    };

    const destapar = () => {
      abierta = true;
      clearInterval(reloj);
      try {
        localStorage.setItem('cumpleBS-abierta', C.espera.abre);
      } catch {
        /* sin almacenamiento disponible: la próxima visita confirma la hora otra vez */
      }
      raiz.classList.remove('en-espera');
      zona.classList.add('abierta');
      setTimeout(() => zona.remove(), 1600);
      abrir();
    };

    const empezar = () => {
      if (!reloj) reloj = setInterval(contar, 250);
      contar();
    };

    // Vuelve a preguntar cada tanto, y al regresar a la pestaña o a internet
    let preguntando = false;
    let siguiente;
    const confirmarHora = async () => {
      if (preguntando || abierta) return;
      preguntando = true;
      clearTimeout(siguiente);
      const bien = await horaReal.consultar();
      preguntando = false;
      empezar();
      siguiente = setTimeout(confirmarHora, bien ? 5 * 60000 : 4000);
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) confirmarHora();
    });
    window.addEventListener('online', confirmarHora);
    confirmarHora();
    // Con una conexión lenta, no dejar la pantalla vacía
    setTimeout(() => {
      if (!reloj) empezar();
    }, 2000);
  }

  /* ---------- Corazones flotantes ---------- */
  function crearCorazones(contenedor) {
    if (reducirMovimiento) return;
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

  /* ---------- El mundo el día que naciste ---------- */
  function pintarNaciste() {
    const datos = C.naciste;
    if (!datos) {
      ocultarSeccion('naciste');
      return;
    }

    if (datos.foto) {
      const figura = $('#periodicoFoto');
      const imagen = $('img', figura);
      const portada = $('#periodicoPortada');
      const quitar = () => {
        figura.hidden = true;
        portada.classList.remove('con-foto');
      };
      imagen.addEventListener('error', quitar);
      imagen.src = datos.foto;
      imagen.alt = datos.pie || '';
      figura.hidden = false;
      portada.classList.add('con-foto');
    }

    const columnas = $('#periodicoColumnas');
    (datos.columnas || []).forEach(({ titulo, notas = [] }) => {
      const columna = crear('section', 'periodico-columna');
      columna.append(crear('h4', 'periodico-seccion', titulo));
      notas.forEach((nota) => {
        const el = crear('article', 'periodico-nota');
        el.append(crear('h5', null, nota.titulo), crear('p', null, nota.texto));
        columna.append(el);
      });
      columnas.append(columna);
    });

    const recuadros = $('#periodicoDatos');
    (datos.datos || []).forEach(({ titulo, texto }) => {
      const el = crear('div', 'periodico-dato');
      el.append(crear('strong', null, titulo), crear('p', null, texto));
      recuadros.append(el);
    });
  }

  /* ---------- Feliz cumpleaños en muchos idiomas ----------
     Sellos de pasaporte. Si el dispositivo tiene una voz para ese idioma, al
     tocar el sello lo dice en voz alta. */
  function iniciarIdiomas() {
    const lista = (C.idiomas || []).filter((item) => item && item.frase);
    if (!lista.length) {
      ocultarSeccion('idiomas');
      return;
    }
    $('#idiomasCantidad').textContent = lista.length;

    const voz = 'speechSynthesis' in window ? window.speechSynthesis : null;
    const contenedor = $('#sellos');
    const todos = $('#idiomasTodos');
    const giros = [-6, 4, -2, 7, -4, 2, -7, 5];
    let enCadena = false;

    // La voz más parecida: primero la del mismo país, si no cualquiera del idioma
    const vozPara = (codigo = '') => {
      const voces = voz ? voz.getVoices() : [];
      const normal = (lang) => lang.replace('_', '-').toLowerCase();
      const idioma = codigo.split('-')[0].toLowerCase();
      return (
        voces.find((v) => normal(v.lang) === codigo.toLowerCase()) ||
        voces.find((v) => normal(v.lang).split('-')[0] === idioma) ||
        null
      );
    };

    const sellos = lista.map((item, i) => {
      const boton = crear('button', `sello sello-forma-${i % 4} sello-tinta-${(i * 2) % 5}`);
      boton.type = 'button';
      boton.style.setProperty('--giro', `${giros[i % giros.length]}deg`);
      const nombre = item.nativo && item.nativo !== item.idioma ? `${item.nativo} · ${item.idioma}` : item.idioma;
      const frase = crear('span', 'sello-frase', item.frase);
      if (item.voz) frase.lang = item.voz;
      frase.dir = 'auto';
      boton.append(crear('span', 'sello-idioma', nombre), frase);
      if (item.lectura) boton.append(crear('span', 'sello-lectura', item.lectura));
      if (voz) {
        const oido = crear('span', 'sello-oido');
        oido.setAttribute('aria-hidden', 'true');
        oido.innerHTML =
          '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
        boton.append(oido);
      }
      const nota = crear('span', 'sello-nota', 'Tu celular no tiene voz en este idioma');
      boton.append(nota);
      const li = crear('li');
      li.append(boton);
      contenedor.append(li);
      return { item, boton, nota };
    });

    // Marca los sellos sin voz cuando el dispositivo termina de cargar sus voces
    const revisarVoces = () => {
      if (!voz || !voz.getVoices().length) return;
      let alguna = false;
      sellos.forEach((sello) => {
        const tiene = Boolean(sello.item.voz && vozPara(sello.item.voz));
        sello.boton.classList.toggle('sin-voz', !tiene);
        alguna ||= tiene;
      });
      todos.hidden = !alguna;
      if (alguna) $('#idiomasAyuda').textContent = 'Toca cada sello para escuchar cómo se dice.';
    };
    if (voz) {
      revisarVoces();
      voz.onvoiceschanged = revisarVoces;
      setTimeout(revisarVoces, 1200);
    }

    const sellar = (boton) => {
      boton.classList.remove('sellado');
      void boton.offsetWidth;
      boton.classList.add('sellado');
    };

    // Lo dice en voz alta; termina en false si no hay voz para ese idioma
    const decir = (sello) =>
      new Promise((listo) => {
        const elegida = vozPara(sello.item.voz);
        const conocidas = voz ? voz.getVoices().length : 0;
        if (!voz || !sello.item.voz || (conocidas && !elegida)) {
          listo(false);
          return;
        }
        const frase = new SpeechSynthesisUtterance(sello.item.frase);
        frase.lang = sello.item.voz;
        if (elegida) frase.voice = elegida;
        frase.rate = 0.85;
        let reserva;
        const fin = () => {
          clearTimeout(reserva);
          sello.boton.classList.remove('hablando');
          listo(true);
        };
        frase.onend = fin;
        frase.onerror = fin;
        reserva = setTimeout(fin, 8000); // algunos navegadores no avisan cuando terminan
        sello.boton.classList.add('hablando');
        voz.speak(frase);
      });

    const detenerCadena = () => {
      enCadena = false;
      todos.textContent = 'Escúchalos todos';
    };

    sellos.forEach((sello) => {
      sello.boton.addEventListener('click', async () => {
        detenerCadena();
        if (voz) voz.cancel();
        sellar(sello.boton);
        $('#idiomasAnuncio').textContent = '';
        const dicho = await decir(sello);
        revisarVoces();
        if (dicho || !voz) return;
        sello.nota.classList.add('visible');
        setTimeout(() => sello.nota.classList.remove('visible'), 2600);
      });
    });

    todos.addEventListener('click', async () => {
      if (enCadena) {
        detenerCadena();
        voz.cancel();
        return;
      }
      voz.cancel();
      enCadena = true;
      todos.textContent = 'Detener';
      for (const sello of sellos) {
        if (!enCadena) break;
        if (sello.boton.classList.contains('sin-voz')) continue;
        sello.boton.scrollIntoView({ block: 'nearest', behavior: reducirMovimiento ? 'auto' : 'smooth' });
        sellar(sello.boton);
        $('#idiomasAnuncio').textContent = `${sello.item.idioma}: ${sello.item.frase}`;
        await decir(sello);
        await new Promise((r) => setTimeout(r, 300));
      }
      detenerCadena();
    });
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

  /* ---------- Nuestra distancia ---------- */
  // Fecha cuyos campos UTC son los del reloj de pared en esa zona horaria
  const enZona = (zona) =>
    new Date(`${new Date().toLocaleString('sv-SE', { timeZone: zona }).replace(' ', 'T')}Z`);

  function kilometrosEntre(a, b) {
    const rad = Math.PI / 180;
    const h =
      Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
    return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
  }

  function iniciarDistancia() {
    const datos = C.distancia;
    if (!datos) {
      ocultarSeccion('distancia');
      return;
    }
    const { yo, ella } = datos;
    const poner = (el, texto) => {
      if (el.textContent !== texto) el.textContent = texto;
    };
    const hora = (fecha) => {
      const h = fecha.getUTCHours();
      const minutos = String(fecha.getUTCMinutes()).padStart(2, '0');
      return `${h % 12 || 12}:${minutos} ${h < 12 ? 'a.' : 'p.'}\u00a0m.`;
    };

    const actualizar = () => {
      const aqui = enZona(yo.zona);
      const alla = enZona(ella.zona);
      poner($('#lugarYo strong'), hora(aqui));
      poner($('#lugarElla strong'), hora(alla));
      poner($('#distanciaTexto'), datos.texto.replace('{horas}', Math.round(Math.abs(alla - aqui) / 36e5)));

      // Días de calendario, contados con la fecha de ella
      const dias = Math.ceil((Date.parse(datos.encuentro) - alla) / 864e5);
      const zona = $('#distanciaDias');
      zona.classList.toggle('llego', dias <= 0);
      poner($('strong', zona), dias > 0 ? String(dias) : datos.llego);
      poner($('span', zona), dias > 0 ? (dias === 1 ? 'día para vernos' : 'días para vernos') : '');
      $('em', zona).hidden = dias <= 0;
    };
    actualizar();
    setInterval(actualizar, 1000);

    $('#distanciaKm').textContent = kilometrosEntre(yo, ella).toLocaleString('es-CO');
    window.crearGlobo($('#globo'), {
      yo,
      ella,
      etiquetaYo: $('#lugarYo'),
      etiquetaElla: $('#lugarElla'),
      quieto: reducirMovimiento,
    });
  }

  /* ---------- Carta ---------- */
  function pintarCarta() {
    const cuerpo = $('#cartaCuerpo');
    const parrafos = (C.carta && C.carta.parrafos) || [];
    parrafos.forEach((texto) => cuerpo.append(crear('p', null, texto)));
  }

  // Reproductor con la grabación de la carta. Si el archivo todavía no existe no
  // se muestra, salvo en la vista previa, donde avisa qué falta.
  function iniciarVoz() {
    const { audio: ruta } = C.carta || {};
    const zona = $('#voz');
    if (!ruta) return null;

    const audio = new Audio();
    const boton = $('#vozBoton');
    const avance = $('#vozAvance');
    const tiempo = $('#vozTiempo');
    const enMinutos = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const conDuracion = () => Number.isFinite(audio.duration) && audio.duration > 0;

    const pintar = () => {
      const parte = conDuracion() ? audio.currentTime / audio.duration : 0;
      avance.value = parte * 1000;
      avance.style.setProperty('--parte', `${parte * 100}%`);
      avance.setAttribute('aria-valuetext', enMinutos(audio.currentTime));
      // Sin empezar muestra cuánto dura; sonando, por dónde va
      tiempo.textContent = enMinutos(audio.currentTime || (conDuracion() ? audio.duration : 0));
    };
    const estado = () => {
      const suena = !audio.paused && !audio.error;
      zona.classList.toggle('sonando', suena);
      boton.setAttribute('aria-label', suena ? 'Pausar' : 'Escuchar la carta');
    };

    ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked'].forEach((e) => audio.addEventListener(e, pintar));
    ['play', 'pause', 'ended'].forEach((e) => audio.addEventListener(e, estado));
    audio.addEventListener('ended', () => (audio.currentTime = 0));
    audio.addEventListener('error', () => {
      // Ya había cargado: se cayó la conexión, no falta el archivo
      if (conDuracion()) {
        estado();
        return;
      }
      zona.hidden = !document.documentElement.classList.contains('vista-previa');
      zona.classList.add('falta');
      boton.disabled = avance.disabled = true;
      $('#vozTitulo').textContent = `Aquí va tu voz: falta el archivo ${ruta}`;
    });

    boton.addEventListener('click', () => {
      if (audio.error) {
        const iba = audio.currentTime;
        audio.load();
        audio.currentTime = iba;
        audio.play().catch(() => {});
      } else if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });
    avance.addEventListener('input', () => {
      if (conDuracion()) audio.currentTime = (avance.value / 1000) * audio.duration;
    });

    zona.hidden = false;
    audio.preload = 'metadata';
    audio.src = ruta;
    return audio;
  }

  function iniciarCarta() {
    const voz = iniciarVoz();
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
      if (voz) voz.pause();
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
    const guardado = memoria('cumpleBS-razones-vistas');

    $('#razonesCantidad').textContent = total;
    // 100 razones → 10 columnas; con menos razones la grilla se ajusta sola
    grid.style.setProperty('--columnas', Math.min(10, Math.max(3, Math.ceil(Math.sqrt(total)))));

    const vistas = new Set(guardado.leer().filter((i) => Number.isInteger(i) && i >= 0 && i < total));
    const guardar = () => guardado.guardar(vistas);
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

  /* ---------- Deseos ----------
     Un pastel con una vela por deseo. Cada vela apagada oscurece un poco la
     sección; con la última queda a oscuras y aparece el mensaje final. */
  function iniciarDeseos() {
    const deseos = Array.isArray(C.deseos) ? C.deseos : [];
    const total = deseos.length;
    if (!total) return ocultarSeccion('deseos');

    const seccion = $('#deseos');
    const pastel = $('#pastel');
    const texto = $('#deseoTexto');
    const estado = $('#deseosEstado');
    const final = $('#deseosFinal');
    const reiniciar = $('#deseosReiniciar');
    const guardado = memoria('cumpleBS-velas-apagadas');
    let temporizador;

    $('#deseosCantidad').textContent = total;

    // Velas en el orden en que se apagaron: la primera apagada muestra el primer
    // deseo, la segunda el segundo... sin importar cuál haya tocado.
    const apagadas = [...new Set(guardado.leer())].filter((i) => Number.isInteger(i) && i >= 0 && i < total);

    /* Velas repartidas en los tres pisos (medidas en unidades del dibujo, 360 x 366) */
    const abajo = Math.ceil((total * 8) / 18);
    const medio = Math.round((total * 6) / 18);
    const filas = [
      { n: total - abajo - medio, y: 72, rx: 84, ry: 10 },
      { n: medio, y: 148, rx: 126, ry: 13 },
      { n: abajo, y: 234, rx: 166, ry: 16 },
    ];
    const ANCHO = 41;
    const ALTO = 68;
    const velas = filas.flatMap(({ n, y, rx, ry }) =>
      Array.from({ length: n }, (_, k) => {
        const alcance = rx - 20;
        const dx = n > 1 ? -alcance + (2 * alcance * k) / (n - 1) : 0;
        const base = y + ry * 0.75 * Math.sqrt(1 - (dx / rx) ** 2); // siguen la curva del borde
        const vela = crear('button', 'vela');
        vela.type = 'button';
        vela.style.left = `${((180 + dx - ANCHO / 2) / 360) * 100}%`;
        vela.style.top = `${((base - ALTO + 2) / 366) * 100}%`;
        vela.style.setProperty('--ritmo', `${-Math.random() * 2}s`);
        vela.innerHTML = `
          <svg viewBox="0 0 41 68" aria-hidden="true">
            <path class="vela-humo" d="M20.5 22c-6-5 5-9 0-15s5-9 0-15 4-8 1-13"/>
            <path d="M16.500 30a4 1.600 0 0 1 8 0v34.500a4 1.800 0 0 1-8 0z" fill="url(#${k % 2 ? 'velaVino' : 'velaDorada'})"/>
            <path class="vela-mecha" d="M20.500 29.500v-6"/>
            <g class="vela-llama">
              <circle cx="20.500" cy="17" r="19" fill="url(#velaHalo)"/>
              <path d="M20.500 3c3.800 6 6.300 9.500 6.300 14.200a6.300 6.300 0 0 1-12.600 0c0-4.700 2.500-8.200 6.300-14.200z" fill="url(#velaLlama)"/>
              <path d="M20.500 11.500c2 3.200 3.300 5 3.300 7.500a3.300 3.300 0 0 1-6.600 0c0-2.500 1.300-4.300 3.300-7.500z" fill="#fff8dc"/>
            </g>
          </svg>`;
        pastel.append(vela);
        return vela;
      })
    );

    function marcar(i) {
      const turno = apagadas.indexOf(i);
      velas[i].classList.toggle('apagada', turno >= 0);
      velas[i].setAttribute('aria-label', turno >= 0 ? `Deseo ${turno + 1}, vela apagada` : `Vela ${i + 1}, encendida`);
    }

    function mostrar(i) {
      texto.textContent = deseos[apagadas.indexOf(i)];
      texto.classList.remove('entra');
      void texto.offsetWidth; // reinicia la animación
      texto.classList.add('entra');
    }

    function actualizar() {
      const n = total - apagadas.length;
      seccion.style.setProperty('--velas', n / total);
      seccion.classList.toggle('a-oscuras', n === 0);
      estado.textContent = n === 1 ? 'Queda 1 vela encendida' : `Quedan ${n} velas encendidas`;
      estado.hidden = n === 0;
      reiniciar.hidden = n === total;
    }

    const instruccion = () => {
      texto.textContent = 'Toca una vela para apagarla. Cada una guarda un deseo mío para ti.';
    };

    velas.forEach((vela, i) => {
      marcar(i);
      vela.addEventListener('click', () => {
        const nueva = !apagadas.includes(i);
        if (nueva) {
          apagadas.push(i);
          guardado.guardar(apagadas);
          marcar(i);
          actualizar();
          // Deja leer el último deseo antes de pedirle el suyo
          if (apagadas.length === total) {
            temporizador = setTimeout(() => {
              final.hidden = false;
            }, 2600);
          }
        }
        mostrar(i);
      });
    });

    reiniciar.addEventListener('click', () => {
      if (!window.confirm('¿Volver a encender todas las velas?')) return;
      clearTimeout(temporizador);
      apagadas.length = 0;
      guardado.guardar(apagadas);
      velas.forEach((_, i) => marcar(i));
      final.hidden = true;
      instruccion();
      actualizar();
      texto.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'center' });
    });

    actualizar();
    final.hidden = apagadas.length !== total;
    if (apagadas.length === total) texto.textContent = deseos[total - 1];
    else instruccion();
  }

  /* ---------- Sala de regalos ----------
     Cada tarjeta tiene encima un <canvas> con una lámina metálica que se borra
     al pasar el dedo o el mouse. Con la mitad raspada, el resto se quita solo. */
  const CORAZON = new Path2D(
    'M12 21C5 14.600 2 11.300 2 7.600 2 4.600 4.300 2.500 7 2.500c2 0 3.800 1.100 5 3 1.200-1.900 3-3 5-3 2.700 0 5 2.100 5 5.100 0 3.700-3 7-10 13.400z'
  );
  const LAMINAS = [
    ['#c2975a', '#f6e4ba', '#d4af72', '#f1d9a6', '#b98d4b'], // dorada
    ['#c9647f', '#f7ccd6', '#e08aa0', '#f4bfcb', '#bd5975'], // rosa
    ['#c7b1a6', '#fbf2ec', '#dccabf', '#f4e8e0', '#bba497'], // perla
    ['#a9614a', '#f2c9b5', '#cf8a6f', '#ecbda7', '#9c553f'], // cobre
  ];

  function crearLamina(canvas, tono, alDestapar) {
    const ctx = canvas.getContext('2d');
    const COLUMNAS = 20;
    const FILAS = 14;
    let celdas; // cuadrícula gruesa para saber cuánto se ha raspado
    let raspadas;
    let empezada = false;
    let terminada = false;
    let w = 0;
    let h = 0;
    let puntero = null;
    let inicio = null;
    let ultimo = null;
    let raspando = false;

    function pintar() {
      if (empezada || terminada || !canvas.clientWidth) return;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      celdas = new Uint8Array(COLUMNAS * FILAS);
      raspadas = 0;

      const brillo = ctx.createLinearGradient(0, 0, w, h);
      tono.forEach((color, i) => brillo.addColorStop(i / (tono.length - 1), color));
      ctx.fillStyle = brillo;
      ctx.fillRect(0, 0, w, h);

      // Corazones estampados, dejando libre la franja del texto
      ctx.fillStyle = 'rgba(66, 12, 32, 0.13)';
      const paso = 30;
      for (let fila = 0; fila * paso * 0.8 < h + paso; fila++) {
        const y = fila * paso * 0.8;
        if (Math.abs(y - h / 2) < 22) continue;
        for (let x = fila % 2 ? paso / 2 : 0; x < w + paso; x += paso) {
          ctx.save();
          ctx.translate(x - 6, y - 6);
          ctx.scale(0.5, 0.5);
          ctx.fill(CORAZON);
          ctx.restore();
        }
      }

      ctx.fillStyle = '#420c20';
      ctx.font = '800 17px Nunito, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Raspa aquí', w / 2, h / 2);
    }

    function punto(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h };
    }

    function raspar(hasta, e) {
      if (!empezada) {
        empezada = true;
        canvas.style.touchAction = 'none';
      }
      const desde = ultimo || hasta;
      const pincel = Math.max(34, Math.min(48, Math.min(w, h) * 0.2));
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = ctx.strokeStyle = '#000';
      ctx.lineCap = 'round';
      ctx.lineWidth = pincel * 0.8;
      ctx.beginPath();
      ctx.moveTo(desde.x, desde.y);
      ctx.lineTo(hasta.x + 0.01, hasta.y);
      ctx.stroke();

      const pasos = Math.max(1, Math.ceil(Math.hypot(hasta.x - desde.x, hasta.y - desde.y) / 6));
      for (let i = 1; i <= pasos; i++) {
        const x = desde.x + ((hasta.x - desde.x) * i) / pasos;
        const y = desde.y + ((hasta.y - desde.y) * i) / pasos;
        // Borde irregular, como una raspadita de verdad
        for (let j = 0; j < 4; j++) {
          const a = Math.random() * Math.PI * 2;
          const d = pincel * (0.36 + Math.random() * 0.18);
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.8 + Math.random() * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        contar(x, y, pincel / 2);
      }
      ctx.globalCompositeOperation = 'source-over';
      ultimo = hasta;

      confeti.migas(e.clientX, e.clientY, tono);
      if (raspadas / celdas.length >= 0.5) destapar();
    }

    function contar(x, y, radio) {
      const cw = w / COLUMNAS;
      const ch = h / FILAS;
      for (let f = Math.max(0, Math.floor((y - radio) / ch)); f < FILAS && f * ch < y + radio; f++) {
        for (let c = Math.max(0, Math.floor((x - radio) / cw)); c < COLUMNAS && c * cw < x + radio; c++) {
          const i = f * COLUMNAS + c;
          if (celdas[i] || Math.hypot((c + 0.5) * cw - x, (f + 0.5) * ch - y) > radio) continue;
          celdas[i] = 1;
          raspadas++;
        }
      }
    }

    function destapar() {
      if (terminada) return;
      terminada = true;
      canvas.classList.add('fuera');
      setTimeout(() => {
        canvas.hidden = terminada;
      }, reducirMovimiento ? 0 : 500);
      alDestapar();
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (terminada || puntero !== null || e.button !== 0) return;
      puntero = e.pointerId;
      inicio = punto(e);
      ultimo = null;
      // Con el dedo se espera a saber si el gesto es raspar o bajar por la página
      raspando = e.pointerType !== 'touch' || empezada;
      canvas.setPointerCapture(puntero);
      if (raspando) raspar(inicio, e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (terminada || e.pointerId !== puntero) return;
      const p = punto(e);
      if (!raspando) {
        const dx = Math.abs(p.x - inicio.x);
        if (dx < 4 || dx < Math.abs(p.y - inicio.y)) return;
        raspando = true;
        ultimo = inicio;
      }
      raspar(p, e);
    });
    const soltar = (e) => {
      if (e.pointerId === puntero) puntero = ultimo = null;
    };
    canvas.addEventListener('pointerup', soltar);
    canvas.addEventListener('pointercancel', soltar);

    // Un toque sin arrastrar deja una marca, para que se entienda que se raspa
    canvas.addEventListener('click', (e) => {
      if (empezada || terminada) return;
      raspar(punto(e), e);
      ultimo = null;
    });
    // Con teclado se destapa de una vez
    canvas.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      destapar();
    });

    if ('ResizeObserver' in window) new ResizeObserver(pintar).observe(canvas);
    // Repinta cuando cargue la fuente del texto
    if (document.fonts && document.fonts.load) document.fonts.load('800 17px Nunito').then(pintar, () => {});
    pintar();

    return {
      quitar() {
        terminada = true;
        canvas.hidden = true;
      },
      tapar() {
        empezada = terminada = false;
        puntero = ultimo = null;
        canvas.style.touchAction = '';
        canvas.classList.remove('fuera');
        canvas.hidden = false;
        pintar();
      },
    };
  }

  /* Ventanas con el porqué de cada regalo. "porque" puede ser un texto o una
     lista de ventanas { emoji, titulo, texto } que salen una detrás de otra. */
  function ventanasDe(regalo) {
    const porque = regalo.porque;
    const lista = Array.isArray(porque) ? porque : porque ? [porque] : [];
    return lista
      .map((v) => (typeof v === 'string' ? { texto: v } : v || {}))
      .filter((v) => v.texto || v.titulo)
      .map((v) => ({
        emoji: v.emoji || regalo.emoji || '🎁',
        titulo: v.titulo || regalo.titulo || '',
        texto: v.texto || '',
      }));
  }

  const ventana = (() => {
    const dialogo = $('#ventana');
    const puede = !!dialogo && typeof dialogo.showModal === 'function';
    let cola = [];
    let posicion = 0;
    let alCerrar = null;
    const pendientes = []; // por si se destapa otro regalo con una ventana abierta

    function pintar() {
      const v = cola[posicion];
      $('.ventana-emoji', dialogo).textContent = v.emoji;
      $('.ventana-etiqueta', dialogo).textContent =
        cola.length > 1 ? `${posicion + 1} de ${cola.length}` : 'Por qué este regalo';
      $('.ventana-titulo', dialogo).textContent = v.titulo;
      $('.ventana-texto', dialogo).textContent = v.texto;
      $('.ventana-boton', dialogo).textContent = posicion < cola.length - 1 ? 'Siguiente ♥' : 'Cerrar';
      const tarjeta = $('.ventana-tarjeta', dialogo);
      tarjeta.classList.remove('entra');
      void tarjeta.offsetWidth; // reinicia la animación
      tarjeta.classList.add('entra');
    }

    // El botón, Esc y tocar fuera hacen lo mismo: pasar a la siguiente o cerrar.
    // Así no se pierde ninguna ventana (la promesa de la comida va segunda).
    function avanzar() {
      if (posicion < cola.length - 1) {
        posicion++;
        pintar();
        $('.ventana-boton', dialogo).focus();
        return;
      }
      dialogo.close();
    }

    if (puede) {
      $('.ventana-boton', dialogo).addEventListener('click', avanzar);
      dialogo.addEventListener('cancel', (e) => {
        e.preventDefault();
        avanzar();
      });
      dialogo.addEventListener('click', (e) => {
        if (e.target === dialogo) avanzar();
      });
      dialogo.addEventListener('close', () => {
        const fin = alCerrar;
        alCerrar = null;
        cola = [];
        if (fin) fin();
        if (pendientes.length) abrir(...pendientes.shift());
      });
    }

    function abrir(ventanas, despues) {
      if (!puede || !ventanas.length) {
        if (despues) despues();
        return;
      }
      if (dialogo.open) {
        pendientes.push([ventanas, despues]);
        return;
      }
      cola = ventanas;
      posicion = 0;
      alCerrar = despues || null;
      pintar();
      dialogo.showModal();
      $('.ventana-boton', dialogo).focus();
    }

    return { abrir };
  })();

  function iniciarRegalos() {
    const regalos = Array.isArray(C.regalos) ? C.regalos : [];
    const total = regalos.length;
    const sala = $('#regalos');
    if (!total) return ocultarSeccion('regalos');

    const lista = $('#regalosLista');
    const guirnalda = $('#guirnalda');
    const final = $('#regalosFinal');
    const reiniciar = $('#regalosReiniciar');
    const anuncio = $('#regalosAnuncio');
    const guardado = memoria('cumpleBS-regalos-destapados');

    // Se guarda el título y no la posición: así, si agregas o reordenas regalos,
    // ninguno aparece destapado sin haberlo raspado.
    const repetidos = new Map();
    const claves = regalos.map((r) => {
      const n = (repetidos.get(r.titulo) || 0) + 1;
      repetidos.set(r.titulo, n);
      return `${r.titulo}#${n}`;
    });
    const destapados = new Set(guardado.leer().filter((c) => claves.includes(c)));
    const guardar = () => guardado.guardar(destapados);

    /* Guirnalda: a cada regalo le tocan los mismos bombillos */
    const porRegalo = Math.max(1, Math.round((window.innerWidth < 600 ? 10 : 21) / total));
    const bombillos = Array.from({ length: total * porRegalo }, (_, i) => {
      const b = crear('span', 'bombillo');
      const x = (i + 0.5) / (total * porRegalo);
      const t = (x * 3) % 1; // posición dentro de cada una de las 3 ondas del cable
      b.style.left = `${x * 100}%`;
      b.style.top = `${8 + 128 * t * (1 - t)}px`;
      guirnalda.append(b);
      return b;
    });

    function actualizar() {
      const n = destapados.size;
      bombillos.forEach((b, i) => b.classList.toggle('encendido', i % total < n));
      sala.style.setProperty('--luz', n / total);
      guirnalda.setAttribute('aria-label', `${n} de ${total} regalos destapados`);
      reiniciar.hidden = n === 0;
    }

    const tarjetas = regalos.map((r, i) => {
      const tarjeta = crear('li', 'regalo');
      const panel = crear('div', 'regalo-panel');
      const contenido = crear('div', 'regalo-contenido');
      if (r.emoji) {
        const emoji = crear('span', 'regalo-emoji', r.emoji);
        emoji.setAttribute('aria-hidden', 'true');
        contenido.append(emoji);
      }
      contenido.append(crear('h3', 'regalo-titulo', r.titulo || ''));
      if (r.detalle) contenido.append(crear('p', 'regalo-detalle', r.detalle));
      const ventanas = ventanasDe(r);
      let verPorque = null;
      if (ventanas.length) {
        verPorque = crear('button', 'regalo-porque', 'Ver por qué ♥');
        verPorque.type = 'button';
        verPorque.tabIndex = -1; // tapado bajo la lámina hasta rasparlo
        verPorque.addEventListener('click', () => ventana.abrir(ventanas, () => verPorque.focus()));
        contenido.append(verPorque);
      }
      contenido.setAttribute('aria-hidden', 'true');

      const canvas = crear('canvas', 'regalo-lamina');
      canvas.tabIndex = 0;
      canvas.setAttribute('role', 'button');
      canvas.setAttribute('aria-label', `Regalo ${i + 1}: raspa para destaparlo`);

      panel.append(contenido, canvas);
      tarjeta.append(panel);
      lista.append(tarjeta);

      const lamina = crearLamina(canvas, LAMINAS[i % LAMINAS.length], () => {
        tarjeta.classList.add('destapado');
        contenido.removeAttribute('aria-hidden');
        if (verPorque) verPorque.tabIndex = 0;
        anuncio.textContent = `${r.titulo}. ${r.detalle || ''}`;
        destapados.add(claves[i]);
        guardar();
        actualizar();
        // Primero se ve el regalo y luego sale su porqué; con el último regalo,
        // el mensaje final y el confeti esperan a que se cierre la ventana.
        const celebrar = () => {
          if (destapados.size === total && final.hidden) {
            final.hidden = false;
            confeti.lanzar(180);
          }
        };
        setTimeout(() => {
          ventana.abrir(ventanas, () => {
            if (verPorque) verPorque.focus({ preventScroll: true });
            celebrar();
          });
        }, reducirMovimiento ? 0 : 700);
      });
      if (destapados.has(claves[i])) {
        lamina.quitar();
        contenido.removeAttribute('aria-hidden');
        if (verPorque) verPorque.tabIndex = 0;
      }
      return { tarjeta, contenido, lamina, verPorque };
    });

    reiniciar.addEventListener('click', () => {
      if (!window.confirm('¿Volver a tapar todos los regalos?')) return;
      destapados.clear();
      guardar();
      tarjetas.forEach(({ tarjeta, contenido, lamina, verPorque }) => {
        tarjeta.classList.remove('destapado');
        contenido.setAttribute('aria-hidden', 'true');
        if (verPorque) verPorque.tabIndex = -1;
        lamina.tapar();
      });
      final.hidden = true;
      anuncio.textContent = '';
      actualizar();
      lista.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'center' });
    });

    final.hidden = destapados.size !== total;
    actualizar();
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
        p.vy += p.gravedad || 0;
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
      arrancar();
    }

    // Pedacitos de lámina que caen al raspar una tarjeta
    function migas(x, y, tonos) {
      if (!ctx || reducirMovimiento || particulas.length > 320) return;
      if (!animando) ajustar();
      for (let i = 0; i < 2; i++) {
        particulas.push({
          x: x - 10 + Math.random() * 20,
          y,
          tam: 2.5 + Math.random() * 4,
          vx: -1.2 + Math.random() * 2.4,
          vy: -1.5 + Math.random() * 2,
          gravedad: 0.25,
          giro: Math.random() * 360,
          vg: -8 + Math.random() * 16,
          fase: Math.random() * Math.PI * 2,
          color: tonos[Math.floor(Math.random() * tonos.length)],
          corazon: false,
        });
      }
      arrancar();
    }

    function arrancar() {
      if (animando) return;
      animando = true;
      requestAnimationFrame(paso);
    }

    return { lanzar, migas };
  })();

  /* ---------- Arranque ---------- */
  pintarTextos();
  iniciarEspera(() => {
    // Cada parte arranca por separado: si una falla, las demás siguen funcionando
    [
      () => crearCorazones($('.portada .corazones')),
      iniciarNav,
      pintarNaciste,
      iniciarIdiomas,
      pintarLineaTiempo,
      iniciarLineaTiempo,
      iniciarVisor,
      iniciarDistancia,
      pintarCarta,
      iniciarCarta,
      iniciarRazones,
      iniciarDeseos,
      iniciarRegalos,
      iniciarApariciones,
    ].forEach((parte) => {
      try {
        parte();
      } catch (error) {
        console.error(error);
      }
    });

    $('#botonSorpresa').addEventListener('click', () => confeti.lanzar(120));
    const bienvenida = () => setTimeout(() => confeti.lanzar(140), 600);
    if (document.readyState === 'complete') bienvenida();
    else window.addEventListener('load', bienvenida);
  });
})();
