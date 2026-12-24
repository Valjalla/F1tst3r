# Armario

Armario virtual instalable en el iPhone. Se fotografía cada prenda y la app propone un conjunto para cada día, teniendo en cuenta los planes del calendario.

## Privacidad

- Las fotos, los conjuntos y la agenda se guardan solo en el móvil (IndexedDB).
- El enlace del calendario se guarda en el móvil. Para leerlo pasa por la función `netlify/functions/calendario.mjs`, que no guarda nada.
- Nunca subas aquí enlaces de calendario, fotos ni copias de seguridad.

## Publicación

Netlify publica cada cambio que llega a `main`. La app comprueba la versión al abrirse y se recarga sola. Las prendas guardadas se conservan mientras no cambie la dirección web.

## Desarrollo

No hay dependencias ni compilación. `npm test` prueba el motor de conjuntos, la lectura de fechas y la función del calendario. Con `npx netlify dev` se abre todo en local.

- `public/logic.js`: tipos de prenda, ocasiones, combinaciones y fechas.
- `public/app.js`: pantallas, fotos y almacenamiento.
