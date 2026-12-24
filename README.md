# Smart Grid Group · sitio web (versión 4)

HTML, CSS y JavaScript sin compilación, sobre Bootstrap 5.3.3. No carga nada desde otros servidores: Bootstrap y las tipografías van incluidas.

## Verlo en tu equipo
Usa la extensión *Live Server* de VS Code, o en esta carpeta: `python -m http.server 8000` y abre `http://localhost:8000`.

## Estructura
- `index.html`: todo el contenido. Cada empresa es un `<article class="sheet">`; el modal de detalle se llena desde ahí.
- `css/styles.css`: estilos por sección, con índice al inicio.
- `js/scene.js`: escena 3D en WebGL nativo (árbol, red y cubo).
- `js/main.js`: scroll, apariciones, menú, modal y formulario.
- `img/fotos` (cada foto en 900 px, 1920 px y vertical), `img/portadas`, `img/logos`, `fonts`, `vendor`.

## Cambios frecuentes
- **Nueva empresa:** copia un `<article class="sheet">`, sus dos portadas (800 y 1600 px), su logo en `#vinculadas` y su color `--bg` en la sección 5 del CSS. La red 3D tiene cinco nodos: ajusta `NODES` y `LINKS` en `scene.js` y las etiquetas `.nodes`.
- **Portadas:** son capturas de 1440 x 900 de la página de inicio de cada sitio. Reemplázalas cuando el sitio cambie.

## Accesibilidad y respaldo
Con "reducir movimiento", sin WebGL o sin JavaScript, el contenido se muestra completo y estático.

## Formulario
Envía por FormSubmit a smartgridgroup@outlook.com. El primer envío desde el dominio genera un correo de activación que hay que confirmar una sola vez. Al activarlo, FormSubmit entrega un alias: ponlo en `MAIL_TO` (`js/main.js`) para no exponer el correo.

## Publicación
GitHub Pages publica la rama `main` en cada cambio. El dominio está en `CNAME`.

Los créditos de las fotografías están en el pie de página y deben mantenerse visibles.
