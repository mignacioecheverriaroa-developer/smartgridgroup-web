# Smart Grid Group — sitio web (versión Eco-Tech)

Sitio estático sin dependencias ni build: HTML5 semántico, CSS moderno y JavaScript vanilla.

```
index.html        Estructura y contenido
css/styles.css    Estilos (variables en :root, mobile-first, glassmorphism, bento)
js/main.js        Datos de empresas y áreas, red animada, menú móvil, scroll, contadores y formulario
img/*.webp        Portadas de los sitios del grupo
CNAME             Dominio para GitHub Pages (smartgridgroup.cl)
```

## Editar
- Empresas del grupo: arreglo `COMPANIES` en `js/main.js` (agrega su captura en `img/`).
- Áreas del ecosistema: arreglo `AREAS`; el campo `by` enciende el nodo en la red.
- Contadores: atributo `data-to` en `index.html`.
- Formulario: se envía por FormSubmit al correo `FORM_EMAIL` de `js/main.js`. El primer envío manda un correo de activación que hay que aceptar una vez.

## Probar localmente
`python -m http.server` en esta carpeta y abre http://localhost:8000
