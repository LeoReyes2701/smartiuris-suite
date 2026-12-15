# SmartIuris Suite

Sitio estático (HTML, CSS y JavaScript con módulos ES) que presenta el flujo de SmartIuris: consulta en IAJURISS, captura con la extensión **Send To Logseq**, envío a Logseq y nota con la fuente citada. No usa frameworks, CDN ni recursos externos.

## Correrlo en local

Los módulos ES no funcionan abriendo el archivo directamente (`file://`). Hay que usar un servidor local. Desde esta carpeta:

```bash
npx --yes serve .
```

Luego abre la dirección que indique la terminal (normalmente `http://localhost:3000`).

## Estructura

- `index.html`: esqueleto de la página y barra de navegación.
- `src/styles.css`: todos los estilos.
- `src/app.js`: arranca las secciones y el botón "Modo presentación".
- `src/config.js`: **único archivo con datos variables**.
- `src/sections/`: una sección por archivo.
- `public/evidencias/`: capturas de pantalla de respaldo.

## Editar `src/config.js`

| Campo | Qué es |
|---|---|
| `nombre`, `empresa` | Nombre del producto y de la empresa. |
| `integrationMode` | `"http-api"` (predeterminado) usa la API HTTP local de Logseq con token. `"protocol"` es la alternativa documentada: enlace `logseq://x-callback-url/quickCapture`. |
| `iajuriss.url` | Dirección de IAJURISS (chat). |
| `clipper` | Datos de la extensión: nombre (Send To Logseq), desarrollador (Dytes Studio), versión (1.4.0), navegadores (Chrome y Edge), ficha y guía, y `etiqueta` (`SendToLogseq`, la etiqueta que la extensión agrega al bloque). |
| `logseq.version` | Versión de Logseq esperada (`0.10.15`). |
| `logseq.graph` | Nombre del grafo de prueba abierto en Logseq. |
| `logseq.httpApiUrl` | Dirección de la API local (`http://127.0.0.1:12315`). Solo se usa en modo `"http-api"`. |
| `logseq.maxLinkChars` | Límite medido de caracteres para un enlace `logseq://`. Solo aplica al modo `"protocol"`. |
| `curso.url` | URL del curso en Kajabi. Vacía = el botón aparece como "Próximamente". |
| `opciones.mostrarCitaProtocolo` | Muestra el botón "Enviar cita de ejemplo" por enlace `logseq://quickCapture`. **Apagado** por defecto. |
| `opciones.mostrarPruebaConexion` | Muestra el botón "Probar conexión con Logseq". **Apagado** por defecto; actívalo solo tras probarlo desde la página publicada. |
| `citaEjemplo` | Datos de la cita de demostración: página, referencia, extracto y URL de la fuente. Solo se usa si `mostrarCitaProtocolo` está activo. |
| `evidencias` | Rutas de las capturas en `public/evidencias/`. |

### Pendientes (TODO)

- **`curso.url`**: URL del curso en Kajabi. Pendiente; la envía Samuel.
- **Capturas en `public/evidencias/`**: agregar los archivos con los nombres exactos de `config.evidencias` (`paso1` a `paso5`, `luzVerde`, `capturaExito`, `bloqueLogseq`, `arquitectura`). Mientras falten, se muestra un recuadro punteado.
- **`citaEjemplo.extracto`** (opcional): pegar el texto real de la norma o sentencia pública. Hoy dice `TODO`.
- **`citaEjemplo.fuenteUrl`** (opcional): reemplazar por la URL real de la fuente citada. Hoy apunta a IAJURISS como marcador.

No inventes datos en estos campos: si no hay un dato verificado, déjalo como TODO.

> **El token de la API de Logseq es privado: nunca se escribe en el código, el repo ni la página.**

## Despliegue en GitHub Pages

El workflow `.github/workflows/deploy.yml` publica el sitio en cada `push` a `main` (también se puede lanzar a mano desde la pestaña Actions). No compila nada: copia `index.html`, `src/` y `public/` a una carpeta temporal `_site` y la publica.

Requisito único: en el repositorio, **Settings > Pages > Build and deployment > Source = GitHub Actions**.

## Checklist de la computadora de la demo

- [ ] **(a)** Logseq **0.10.15** abierto, con el grafo de prueba (`logseq.graph`) y una página de demo abierta.
- [ ] **(b)** Opciones > Características > "HTTP APIs server" activado, host `127.0.0.1`, puerto `12315`, arranque automático, token creado en "Authorization tokens" y servidor iniciado (el icono "API" de la barra superior lo muestra encendido).
- [ ] **(c)** Send To Logseq instalado, con la dirección `http://127.0.0.1:12315` y el mismo token, y la luz verde de "Conexión del servidor".
- [ ] **(d)** Opción de guardado "Página actual" seleccionada, casilla "Guardar la URL de la página de origen en la propiedad del bloque" marcada, y etiqueta predeterminada `SendToLogseq`.
- [ ] **(e)** Sesión de IAJURISS iniciada en Chrome.
- [ ] **(f)** URL del curso configurada en `curso.url` en `src/config.js` (o el botón marcado como "Próximamente").
- [ ] Sitio abierto desde el servidor local o desde GitHub Pages, no desde `file://`.
- [ ] Modo presentación probado en el proyector antes de la demo.

## Nota de uso de la extensión

- Para capturar texto: selecciona un párrafo, haz clic derecho sobre la selección y elige la opción de la extensión.
- El botón del icono de la extensión solo ofrece **Enlace**, **Artículo** y **Captura de pantalla**.
- La versión gratis no incluye plantillas personalizadas, resaltados con notas ni capturas de pantalla (son funciones **Pro**).

## Notas

- Las carpetas `logseq-clipper/` y `clipper/` no se suben al repositorio (ver `.gitignore`). El clipper del proyecto es Send To Logseq.
- Las credenciales y tokens nunca van en `config.js`.
