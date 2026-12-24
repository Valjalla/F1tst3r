# App personal

Armario virtual instalable en el iPhone. Se fotografía cada prenda y la app propone un conjunto para cada día, teniendo en cuenta los planes del calendario.

## Privacidad

- Las fotos, los conjuntos y la agenda se guardan solo en el móvil (IndexedDB).
- El enlace del calendario se guarda en el móvil y en el secreto `CALENDARIO_URL` del repositorio. GitHub lo lee cada hora y publica los planes cifrados (AES-GCM, con clave derivada del enlace). El archivo es público, pero sin el enlace no se puede leer.
- Nunca subas aquí enlaces de calendario, fotos ni copias de seguridad.

## Publicación

GitHub Pages publica cada cambio que llega a `main` (Settings, Pages, Source: GitHub Actions). La app comprueba la versión al abrirse y se recarga sola. Las prendas guardadas se conservan mientras no cambie la dirección web.

Si el repositorio pasa 60 días sin cambios, GitHub pausa la lectura horaria del calendario. Se reactiva en la pestaña Actions.

## Desarrollo

No hay dependencias ni compilación. `npm test` prueba el motor de conjuntos, la lectura de fechas y el cifrado del calendario. Para abrirla en local: `npx http-server public`.

- `public/logic.js`: tipos de prenda, ocasiones, combinaciones y fechas.
- `public/app.js`: pantallas, fotos y almacenamiento.
