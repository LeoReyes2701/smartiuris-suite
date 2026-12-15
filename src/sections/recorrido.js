// Sección "Así funciona": recorrido de 5 pasos con acción en vivo y captura de respaldo.
// Contrato: export function render(container, config)

const CSS_ID = "recorrido-css";
const CSS = `
.recorrido-cuerpo { flex: 1; min-width: 0; }
.recorrido-titulo { margin: 0 0 0.35rem; font-size: 1.1rem; }
.recorrido-texto { margin: 0 0 0.75rem; }
.recorrido-acciones { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin: 0 0 0.75rem; }
.recorrido-nota { margin: 0 0 0.75rem; }
.recorrido-captura { margin: 0; }
.recorrido-captura img { display: block; max-width: 100%; height: auto; border: 1px solid #d0d7e2; border-radius: 6px; }
.recorrido-captura figcaption { font-size: 0.9rem; margin-top: 0.4rem; }
.recorrido-evidencias { margin-top: 2rem; }
.recorrido-evidencias .recorrido-captura { margin-bottom: 1.5rem; }
.recorrido-presentacion .step { margin-bottom: 2.5rem; }
.recorrido-presentacion .recorrido-titulo { font-size: 1.6rem; margin-bottom: 0.75rem; }
.recorrido-presentacion .recorrido-captura img { width: 100%; max-height: 70vh; object-fit: contain; }
.recorrido-presentacion .recorrido-captura .placeholder-img { min-height: 40vh; font-size: 1.2rem; }
`;

// Estado del módulo: contenedor y configuración del último render.
// presentacion: null hasta el primer render; luego true/false.
let contenedor = null;
let configActual = null;
let presentacion = null;

// Pasos del recorrido. texto y accion reciben la configuración.
const PASOS = [
  {
    titulo: "Consulta en IAJURISS",
    texto: () => "Abre IAJURISS y haz tu consulta jurídica.",
    accion: (config) => [
      crear("div", { className: "recorrido-acciones" }, [
        crear("a", {
          href: config.iajuriss.url,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn-primary",
          text: "Abrir IAJURISS",
        }),
      ]),
    ],
  },
  {
    titulo: "Seleccionar el texto y enviarlo con Send To Logseq",
    texto: () =>
      "Selecciona un párrafo de la sentencia o ley, haz clic DERECHO sobre la selección y elige la opción de Send To Logseq.",
    accion: (config) => {
      const nota = crear("div", {
        className: "note hidden recorrido-nota",
        text:
          "Conviene seleccionar un párrafo que incluya el número y la fecha de la sentencia: solo quedan guardados si están dentro del texto seleccionado. " +
          "El botón del icono de la extensión solo ofrece Enlace, Artículo y Captura de pantalla, no el texto seleccionado.",
      });
      const boton = crear("button", {
        type: "button",
        className: "btn btn-secondary",
        text: "Ver instrucciones",
        "aria-expanded": "false",
      });
      boton.addEventListener("click", () => {
        const oculta = nota.classList.toggle("hidden");
        boton.setAttribute("aria-expanded", String(!oculta));
        boton.textContent = oculta ? "Ver instrucciones" : "Ocultar instrucciones";
      });
      return [
        crear("div", { className: "recorrido-acciones" }, [
          boton,
          crear("a", {
            href: config.clipper.guiaUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn-secondary",
            text: "Guía de la extensión",
          }),
        ]),
        nota,
      ];
    },
  },
  {
    titulo: "Envío a la API local de Logseq",
    texto: (config) => textoEnvio(config),
    accion: (config) => [
      crear("div", { className: "recorrido-acciones" }, [
        crear("a", {
          href: config.clipper.fichaUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn-secondary",
          text: "Ver Send To Logseq en la Chrome Web Store",
        }),
      ]),
    ],
  },
  {
    titulo: "Bloque creado en Logseq",
    texto: (config) =>
      "Logseq crea un bloque con el texto, la etiqueta " +
      config.clipper.etiqueta +
      " y la propiedad url con la página de origen (la página del chat de IAJURISS, no una dirección propia de cada sentencia).",
    accion: (config) => {
      const boton = crear("button", {
        type: "button",
        className: "btn btn-primary",
        text: "Abrir Logseq",
      });
      boton.addEventListener("click", () => {
        window.location.href = "logseq://graph/" + encodeURIComponent(config.logseq.graph);
      });
      return [crear("div", { className: "recorrido-acciones" }, [boton])];
    },
  },
  {
    titulo: "El curso enseña el proceso",
    texto: () => "El curso explica este proceso paso a paso.",
    accion: (config) => {
      const url = config.curso.url;
      if (!url) {
        return [
          crear("div", { className: "recorrido-acciones" }, [
            crear("button", {
              type: "button",
              className: "btn btn-secondary",
              text: "Próximamente",
              disabled: "",
            }),
          ]),
        ];
      }
      return [
        crear("div", { className: "recorrido-acciones" }, [
          crear("a", {
            href: url,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn-secondary",
            text: "Ver el curso",
          }),
        ]),
      ];
    },
  },
];

// Capturas del bloque "Evidencias de respaldo" (claves de config.evidencias).
const EVIDENCIAS = [
  { clave: "luzVerde", pie: "Luz verde de «Conexión del servidor» en la extensión" },
  { clave: "capturaExito", pie: "Mensaje «Contenido capturado con éxito»" },
  { clave: "bloqueLogseq", pie: "Bloque creado en Logseq" },
];

// Texto del paso 3 según el modo de integración.
function textoEnvio(config) {
  if (config.integrationMode === "http-api") {
    return (
      "La extensión envía la captura a la API HTTP local de Logseq (" +
      config.logseq.httpApiUrl +
      ") usando un token de autorización. Logseq debe estar abierto con el servidor HTTP encendido."
    );
  }
  return (
    "El clipper arma un enlace logseq://x-callback-url/quickCapture y lo abre; Logseq crea la nota. Límite: unos " +
    formatearNumero(config.logseq.maxLinkChars) +
    " caracteres de enlace."
  );
}

// 32703 -> "32 700" (redondeo a centenas, separador de miles con espacio).
function formatearNumero(n) {
  const redondeado = Math.round(Number(n) / 100) * 100;
  return String(redondeado).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Crea un elemento. attrs: "text" = textContent, "className" = clase, resto = atributos.
function crear(tag, attrs, hijos) {
  const nodo = document.createElement(tag);
  const a = attrs || {};
  for (const clave of Object.keys(a)) {
    if (clave === "text") nodo.textContent = a[clave];
    else if (clave === "className") nodo.className = a[clave];
    else nodo.setAttribute(clave, a[clave]);
  }
  (hijos || []).forEach((h) => nodo.appendChild(h));
  return nodo;
}

// Figura con imagen; si falla la carga se sustituye por una caja de texto.
function figuraImagen(ruta, alt, pie) {
  const figura = crear("figure", { className: "recorrido-captura" });
  const img = crear("img", {
    src: ruta,
    alt: alt,
    loading: "lazy",
  });
  img.addEventListener(
    "error",
    () => {
      const caja = crear("div", {
        className: "placeholder-img",
        text: "Captura pendiente: " + ruta,
      });
      figura.replaceChild(caja, img);
    },
    { once: true }
  );
  figura.appendChild(img);
  if (pie) figura.appendChild(crear("figcaption", { text: pie }));
  return figura;
}

// Captura de respaldo de un paso.
function captura(config, n) {
  return figuraImagen(config.evidencias["paso" + n], "Captura de respaldo del paso " + n);
}

// Bloque "Evidencias de respaldo" con pie de foto.
function bloqueEvidencias(config) {
  const figuras = EVIDENCIAS.map((e) =>
    figuraImagen(config.evidencias[e.clave], e.pie, e.pie)
  );
  return crear("div", { className: "recorrido-evidencias" }, [
    crear("h3", { className: "recorrido-titulo", text: "Evidencias de respaldo" }),
    ...figuras,
  ]);
}

function paso(config, n, datos, soloPresentacion) {
  const cuerpo = crear("div", { className: "recorrido-cuerpo" });
  cuerpo.appendChild(crear("h3", { className: "recorrido-titulo", text: datos.titulo }));
  if (!soloPresentacion) {
    cuerpo.appendChild(crear("p", { className: "recorrido-texto", text: datos.texto(config) }));
    datos.accion(config).forEach((nodo) => cuerpo.appendChild(nodo));
  }
  cuerpo.appendChild(captura(config, n));
  return crear("li", { className: "step" }, [
    crear("div", { className: "step-num", text: String(n) }),
    cuerpo,
  ]);
}

// Dibuja la sección completa dentro del contenedor guardado.
function dibujar() {
  if (!contenedor || !configActual) return;
  const activa = presentacion === true;
  const lista = crear("ol", { className: "steps" });
  PASOS.forEach((datos, i) => lista.appendChild(paso(configActual, i + 1, datos, activa)));
  const wrapper = crear(
    "div",
    { className: "container recorrido" + (activa ? " recorrido-presentacion" : "") },
    [
      crear("h2", { className: "section-title", text: "Así funciona" }),
      lista,
      bloqueEvidencias(configActual),
    ]
  );
  contenedor.textContent = "";
  contenedor.appendChild(wrapper);
}

function inyectarCss() {
  if (document.getElementById(CSS_ID)) return;
  const style = crear("style", { id: CSS_ID });
  style.textContent = CSS;
  document.head.appendChild(style);
}

// Modo presentación: se escucha en document y se vuelve a dibujar al cambiar.
document.addEventListener("modo-presentacion", (event) => {
  presentacion = !!(event.detail && event.detail.activo);
  dibujar();
});

export function render(container, config) {
  inyectarCss();
  contenedor = container;
  configActual = config;
  if (presentacion === null) {
    presentacion = document.body.classList.contains("presentacion");
  }
  dibujar();
}
