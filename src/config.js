// Único archivo con datos variables. Nada de esto se inventa: lo que falta va como TODO.
// IMPORTANTE: el token de la API de Logseq NUNCA se escribe aquí ni en ningún archivo del repo.
export const config = {
  nombre: "SmartIuris",
  empresa: "Ponslink Software",

  // "http-api"  = Send To Logseq -> API HTTP local de Logseq (127.0.0.1:12315) con token (modo del proyecto)
  // "protocol"  = alternativa documentada: enlace logseq://x-callback-url/quickCapture (otro tipo de clipper)
  integrationMode: "http-api",

  iajuriss: {
    url: "https://iajuriss.com/chat-pro",
  },

  clipper: {
    nombre: "Send To Logseq",
    desarrollador: "Dytes Studio",
    version: "1.4.0",
    navegadores: "Chrome y Edge",
    fichaUrl: "https://chromewebstore.google.com/detail/send-to-logseq/mgdccnefjlmhnfbmlnhddoogimbpmilj",
    guiaUrl: "https://logseq-clipper.dytes.cc/how-to/",
    etiqueta: "SendToLogseq", // etiqueta predeterminada que la extensión agrega al bloque
  },

  logseq: {
    version: "0.10.15",
    graph: "grafo-pruebas", // nombre del grafo abierto en Logseq
    httpApiUrl: "http://127.0.0.1:12315", // API HTTP local (host 127.0.0.1, puerto 12315)
    maxLinkChars: 32703, // límite medido SOLO para el enlace logseq:// (modo "protocol")
  },

  curso: {
    url: "", // TODO: URL del curso en Kajabi (pendiente, la envía Samuel). Vacío = botón "Próximamente"
  },

  // Funciones opcionales, ocultas por defecto
  opciones: {
    mostrarCitaProtocolo: false, // botón "Enviar cita de ejemplo" por enlace logseq://quickCapture (probado en 0.10.15/Windows)
    mostrarPruebaConexion: false, // botón "Probar conexión con Logseq"; activar solo tras probarlo desde la página publicada
  },

  // Cita de ejemplo (solo se usa si opciones.mostrarCitaProtocolo = true)
  citaEjemplo: {
    page: "Cita CRBV Art 75 (demo)",
    referencia: "CRBV Art. 75",
    extracto: "TODO: pegar aquí el extracto (texto de la norma o sentencia pública)",
    fuenteUrl: "https://iajuriss.com/chat-pro", // TODO: reemplazar por la URL real de la fuente citada
  },

  // Capturas de respaldo (el usuario las agrega después en public/evidencias/)
  evidencias: {
    paso1: "public/evidencias/paso1-consulta-iajuriss.png",
    paso2: "public/evidencias/paso2-clic-derecho.png",
    paso3: "public/evidencias/paso3-envio-api.png",
    paso4: "public/evidencias/paso4-bloque-logseq.png",
    paso5: "public/evidencias/paso5-curso.png",
    luzVerde: "public/evidencias/extension-luz-verde.png",
    capturaExito: "public/evidencias/mensaje-captura-exitosa.png",
    bloqueLogseq: "public/evidencias/logseq-bloque-creado.png",
    arquitectura: "public/evidencias/arquitectura.png",
  },
};
