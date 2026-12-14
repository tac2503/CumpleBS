# CumpleBS 🎂

Página de cumpleaños para Brianna, hecha con HTML, CSS y JavaScript puro (sin dependencias ni compilación), lista para GitHub Pages.

## Secciones

- **Portada**: su nombre, un mensaje de cumpleaños y confeti.
- **Nuestra historia**: línea del tiempo que se abre con un botón y se recorre arrastrando con el mouse, con la rueda, con las flechas o deslizando el dedo.
- **Tu carta**: un sobre que se abre al tocarlo y muestra la carta.
- **Razones**: grilla de corazones numerados (pensada para 100). Al tocar uno, su razón aparece en una tarjeta destacada; también hay un botón "Una al azar". El avance se guarda en el navegador, así que puede seguir otro día.
- **Deseos**: un pastel con una vela por deseo. Al tocar una vela se apaga y aparece un deseo; con la última todo queda a oscuras para que ella pida el suyo.
- **Sala de regalos**: tarjetas para raspar con el dedo o el mouse. Con cada regalo destapado se encienden luces en la sala. También se guarda el avance.

## Cómo personalizarla

Todo el contenido personal está en **[js/contenido.js](js/contenido.js)**:

| Qué | Dónde |
| --- | --- |
| Nombre y mensaje de la portada | `nombre`, `apellido`, `portada` |
| Momentos de la línea del tiempo | `momentos` (agrega o quita los que quieras) |
| La carta | `carta.parrafos` (un texto por párrafo) y `carta.firma` |
| Razones | `razones` (cada texto es un corazón de la grilla) |
| Deseos del pastel | `deseos` (una vela por texto, salen en ese orden), `deseosFinal` y `edad` |
| Regalos para raspar | `regalos` (título, detalle y emoji de cada tarjeta) y `regalosFinal` |

Los títulos de cada sección ("Cada momento contigo", etc.) están en [index.html](index.html).

### Agregar fotos a la línea del tiempo

1. Copia la foto a la carpeta `img/` (por ejemplo `img/primera-cita.jpg`).
2. En el momento correspondiente pon `imagen: "img/primera-cita.jpg"`.
3. Fotos de menos de ~500 KB cargan rápido en el celular. Si la ruta está mal, se muestra el emoji.

Ojo: GitHub Pages distingue mayúsculas de minúsculas, así que `Foto.JPG` y `foto.jpg` no son el mismo archivo.

## Probar en tu computadora

Abre `index.html` en el navegador, o usa la extensión **Live Server** de VS Code para que se recargue sola al guardar.

Las razones, los deseos y los regalos que descubras mientras pruebas quedan guardados solo en tu navegador (no en el de ella). Para ocultarlos otra vez usa el enlace que aparece al final de cada sección ("Volver a empezar desde cero", "Volver a encender las velas" y "Volver a tapar los regalos").

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub (`git push`).
2. En GitHub ve a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.
4. En uno o dos minutos la página estará en `https://<tu-usuario>.github.io/<nombre-del-repo>/`.

Ojo: si el repositorio es público, cualquiera con el enlace puede ver la página (incluida la carta).
