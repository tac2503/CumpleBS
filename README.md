# CumpleBS 🎂

Página de cumpleaños para Brianna, hecha con HTML, CSS y JavaScript puro (sin dependencias ni compilación), lista para GitHub Pages.

## Secciones

- **Cuenta regresiva**: tapa toda la página hasta el 31 de diciembre a las 12:00 a. m. de Canarias (7:00 p. m. del 30 en Colombia) y se abre sola. Mientras tanto, el muñequito arma un regalo gigante que avanza con los días: la tapa se pone en la última hora y el moño en los últimos diez segundos.
- **Portada**: su nombre, un mensaje de cumpleaños y confeti.
- **El mundo el día que naciste**: un periódico del 31 de diciembre de 2008 con noticias de España, Colombia y el mundo, y datos curiosos de ese día.
- **Feliz cumpleaños en 18 idiomas**: sellos de pasaporte. Al tocar uno, el celular lo dice en voz alta si tiene voz para ese idioma; también hay un botón para escucharlos todos.
- **Nuestra historia**: línea del tiempo que se abre con un botón y se recorre arrastrando con el mouse, con la rueda, con las flechas o deslizando el dedo.
- **Nuestra distancia**: un globo terráqueo con los dos personajes del proyecto YearAgo, unidos por una línea, con la hora de cada lugar y los días que faltan para verse. Se puede girar con el dedo o el mouse, y la luz del globo muestra dónde es de día en ese momento.
- **Tu carta**: un sobre que se abre al tocarlo y muestra la carta, con un reproductor para escucharla.
- **Razones**: grilla de corazones numerados (pensada para 100). Al tocar uno, su razón aparece en una tarjeta destacada; también hay un botón "Una al azar". El avance se guarda en el navegador, así que puede seguir otro día.
- **Deseos**: un pastel con una vela por deseo. Al tocar una vela se apaga y aparece un deseo; con la última todo queda a oscuras para que ella pida el suyo.
- **Sala de regalos**: tarjetas para raspar con el dedo o el mouse. Al destapar una, sale una ventana con el porqué de ese regalo (el de la comida tiene dos: la comida a domicilio y la promesa de junio). Con cada regalo destapado se encienden luces en la sala, y el botón "Ver por qué" vuelve a abrir su ventana. También se guarda el avance.

## Cómo personalizarla

Todo el contenido personal está en **[js/contenido.js](js/contenido.js)**:

| Qué | Dónde |
| --- | --- |
| Nombre y mensaje de la portada | `nombre`, `apellido`, `portada` |
| El periódico de 2008 | `naciste` (titular, noticias, recuadros y una foto opcional) |
| Felicitaciones en idiomas | `idiomas` (frase, cómo se lee y código de voz de cada uno) |
| Momentos de la línea del tiempo | `momentos` (agrega o quita los que quieras) |
| Cuenta regresiva | `espera` (fecha de apertura, clave y textos) |
| Distancia | `distancia` (coordenadas, zonas horarias, día del encuentro y textos) |
| La carta | `carta.parrafos` (un texto por párrafo) y `carta.firma` |
| Tu voz leyendo la carta | `carta.audio` (ruta del archivo) |
| Razones | `razones` (cada texto es un corazón de la grilla) |
| Deseos del pastel | `deseos` (una vela por texto, salen en ese orden), `deseosFinal` y `edad` |
| Regalos para raspar | `regalos` (título, detalle, emoji y el porqué de cada tarjeta) y `regalosFinal` |

Los títulos de cada sección ("Cada momento contigo", etc.) están en [index.html](index.html).

### Entrar antes de que termine la cuenta regresiva

Agrega `?ver=tomas` al final de la dirección:

```
https://tac2503.github.io/CumpleBS/?ver=tomas
```

La palabra se cambia en `espera.clave`. Solo funciona con esa dirección: quien entre por la normal sigue viendo la cuenta regresiva. Para ver el momento en que se abre, pon en `espera.abre` una hora un minuto más tarde que la actual, mírala en tu computadora y **devuélvela a `2026-12-31T00:00:00Z`** antes de subir los cambios.

La hora se le pregunta a GitHub, así que cambiar el reloj del celular no adelanta nada. Por eso la página necesita internet para confirmar la hora la primera vez que se abre; después, ese dispositivo lo recuerda. Solo si abres `index.html` como archivo en tu computadora se usa el reloj de la computadora.

Aun así es una sorpresa, no un candado: los textos y la clave están en un repositorio público.

### Agregar tu voz a la carta

1. Graba la carta con el celular y guarda el archivo en la carpeta `audio/`.
2. Si se llama `carta.mp3` no hay que tocar nada más. Si tiene otro nombre o es `.m4a`, escríbelo en `carta.audio`, por ejemplo `"audio/carta.m4a"`.
3. Entra con `?ver=tomas` y abre la carta para probarlo.

Mientras falte el archivo, con `?ver=tomas` aparece un aviso en la carta; a ella no le sale nada. Los audios de WhatsApp (`.ogg` u `.opus`) no suenan en algunos iPhone: conviértelos a mp3 o usa la grabadora del celular.

### Cambiar el día en que se ven

Cuando tengan la fecha exacta, ponla en `distancia.encuentro` (`"año-mes-día"`) y cambia el texto de `distancia.cuando`. Por ahora cuenta hasta el 1 de junio de 2027.

### Agregar fotos a la línea del tiempo

1. Copia la foto a la carpeta `img/` (por ejemplo `img/primera-cita.jpg`).
2. En el momento correspondiente pon `imagen: "img/primera-cita.jpg"`.
3. Fotos de menos de ~500 KB cargan rápido en el celular. Si la ruta está mal, se muestra el emoji.

Ojo: GitHub Pages distingue mayúsculas de minúsculas, así que `Foto.JPG` y `foto.jpg` no son el mismo archivo.

## Probar en tu computadora

Abre `index.html` en el navegador, o usa la extensión **Live Server** de VS Code para que se recargue sola al guardar. Agrega `?ver=tomas` al final de la dirección para saltarte la cuenta regresiva.

Las razones, los deseos y los regalos que descubras mientras pruebas quedan guardados solo en tu navegador (no en el de ella). Para ocultarlos otra vez usa el enlace que aparece al final de cada sección ("Volver a empezar desde cero", "Volver a encender las velas" y "Volver a tapar los regalos").

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub (`git push`).
2. En GitHub ve a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.
4. En uno o dos minutos la página estará en `https://<tu-usuario>.github.io/<nombre-del-repo>/`.

Ojo: si el repositorio es público, cualquiera con el enlace puede ver la página (incluida la carta).
