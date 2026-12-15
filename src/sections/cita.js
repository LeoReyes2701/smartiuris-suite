// Sección #cita: herramientas OPCIONALES, ocultas por defecto (ver config.opciones).
// 1) Cita de ejemplo por enlace logseq:// (no es el mecanismo del clipper).
// 2) Prueba de la API HTTP local de Logseq con token en memoria (solo modo "http-api").
const STYLE_ID = "cita-style";

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .cita-wrap { padding-bottom: 1rem; }
    .cita-campos { display: grid; grid-template-columns: max-content 1fr; gap: 0.35rem 1rem; margin: 0.75rem 0; }
    .cita-campos dt { font-weight: 700; }
    .cita-campos dd { margin: 0; overflow-wrap: anywhere; }
    .cita-acciones { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; margin: 0.75rem 0; }
    .cita-contador { font-variant-numeric: tabular-nums; margin: 0.5rem 0; }
    .cita-pre { white-space: pre-wrap; word-break: break-all; font-size: 0.85rem; padding: 0.75rem; background: #f1f5f9; border-radius: 8px; }
    .cita-detalle { margin: 0.75rem 0; }
    .cita-bloque { margin-top: 0.5rem; }
    .cita-prueba { margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #cbd5e1; }
    .cita-label { display: block; font-weight: 700; margin-bottom: 0.35rem; }
    .cita-input { padding: 0.5rem; min-width: min(100%, 320px); font: inherit; }
    .cita-resultado { margin: 0.75rem 0; min-height: 1.5em; }
    .cita-ok { color: #166534; font-weight: 700; }
  `;
  document.head.appendChild(style);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function construirContenido(cita) {
  return cita.extracto + "\nreferencia:: [[" + cita.referencia + "]]\nsource:: " + cita.fuenteUrl;
}

function construirEnlace(cita) {
  const contenido = construirContenido(cita);
  return (
    "logseq://x-callback-url/quickCapture?page=" +
    encodeURIComponent(cita.page) +
    "&content=" +
    encodeURIComponent(contenido)
  );
}

// Opcional (config.opciones.mostrarCitaProtocolo): cita de ejemplo por enlace logseq://.
function construirCitaProtocolo(config) {
  const cita = config.citaEjemplo;
  const maxChars = config.logseq.maxLinkChars;
  const enlace = construirEnlace(cita);
  const longitud = enlace.length;
  const excede = longitud > maxChars;

  const bloque = el("div", "cita-bloque");
  bloque.appendChild(el("h3", "", "Enviar cita de ejemplo a Logseq"));
  bloque.appendChild(
    el(
      "p",
      "note",
      "Función opcional vía protocolo logseq://, independiente de Send To Logseq. No es el mecanismo del clipper."
    )
  );
  bloque.appendChild(
    el("p", "", "Demostración en vivo: envía esta cita directamente a Logseq, sin depender del clipper.")
  );

  if (String(cita.extracto || "").trim().startsWith("TODO")) {
    bloque.appendChild(el("p", "warn", "Falta definir el extracto en src/config.js"));
  }

  // Datos de la cita
  const campos = el("dl", "cita-campos");
  [
    ["Página", cita.page],
    ["Referencia", cita.referencia],
    ["Extracto", cita.extracto],
    ["Fuente", cita.fuenteUrl],
  ].forEach(([clave, valor]) => {
    campos.appendChild(el("dt", "", clave));
    campos.appendChild(el("dd", "", valor === undefined || valor === null ? "" : String(valor)));
  });
  bloque.appendChild(campos);

  // Contador de longitud del enlace
  const contador = el("p", "cita-contador", "Enlace: " + longitud + " de " + maxChars + " caracteres");
  contador.setAttribute("aria-live", "polite");
  bloque.appendChild(contador);

  // Botón de envío
  const acciones = el("div", "cita-acciones");
  const btn = el("button", "btn btn-primary", "Enviar cita a Logseq");
  btn.type = "button";
  if (excede) {
    btn.disabled = true;
  }
  btn.addEventListener("click", () => {
    window.location.href = enlace;
  });
  acciones.appendChild(btn);
  bloque.appendChild(acciones);

  if (excede) {
    bloque.appendChild(
      el(
        "p",
        "warn",
        "El enlace generado tiene " + longitud + " caracteres y supera el máximo medido para Logseq (" +
          maxChars + "). El botón está deshabilitado: acorta el extracto en src/config.js."
      )
    );
  }

  bloque.appendChild(
    el("p", "note", "Logseq debe estar abierto con el grafo cargado. Chrome puede pedir permiso: elige Abrir.")
  );

  // Enlace generado, para revisión
  const detalle = document.createElement("details");
  detalle.className = "cita-detalle";
  const resumen = el("summary", "", "Ver el enlace generado");
  const pre = el("pre", "cita-pre", enlace);
  detalle.appendChild(resumen);
  detalle.appendChild(pre);
  bloque.appendChild(detalle);

  return bloque;
}

// Opcional (modo "http-api" y config.opciones.mostrarPruebaConexion): prueba con el token en memoria.
function construirPruebaConexion(config) {
  const bloque = el("div", "cita-prueba");
  bloque.appendChild(el("h3", "", "Opcional: probar conexión con la API de Logseq"));
  bloque.appendChild(
    el(
      "p",
      "note",
      "Chrome puede pedir permiso de acceso a la red local, o bloquear la petición; si falla, la página sigue funcionando."
    )
  );

  const etiqueta = el("label", "cita-label", "Token de la API de Logseq");
  const input = document.createElement("input");
  input.type = "password";
  input.autocomplete = "off";
  input.className = "cita-input";
  input.id = "cita-token-input";
  etiqueta.htmlFor = input.id;

  // El token vive solo en esta variable en memoria: no se guarda en localStorage ni en el código.
  let tokenEnMemoria = "";
  input.addEventListener("input", () => {
    tokenEnMemoria = input.value;
  });

  const resultado = el("p", "cita-resultado");
  resultado.setAttribute("aria-live", "polite");

  const btnProbar = el("button", "btn btn-secondary", "Probar conexión con Logseq");
  btnProbar.type = "button";
  btnProbar.addEventListener("click", async () => {
    resultado.className = "cita-resultado";
    resultado.textContent = "";
    try {
      const respuesta = await fetch(config.logseq.httpApiUrl + "/api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + tokenEnMemoria,
        },
        body: JSON.stringify({ method: "logseq.App.getCurrentGraph", args: [] }),
      });
      if (!respuesta.ok) {
        throw new Error("HTTP " + respuesta.status);
      }
      resultado.className = "cita-resultado cita-ok";
      resultado.textContent = "Conexión correcta";
    } catch {
      resultado.className = "cita-resultado warn";
      resultado.textContent =
        "No se pudo conectar (el navegador puede bloquear el acceso a la red local). " +
        "La página sigue funcionando.";
    }
  });

  const acciones = el("div", "cita-acciones");
  acciones.appendChild(btnProbar);

  bloque.appendChild(etiqueta);
  bloque.appendChild(input);
  bloque.appendChild(acciones);
  bloque.appendChild(resultado);
  return bloque;
}

export function render(container, config) {
  const mostrarCita = config.opciones.mostrarCitaProtocolo === true;
  const mostrarPrueba =
    config.integrationMode === "http-api" && config.opciones.mostrarPruebaConexion === true;

  if (!mostrarCita && !mostrarPrueba) {
    container.replaceChildren();
    container.hidden = true;
    return;
  }
  container.hidden = false;
  ensureStyle();

  const wrap = el("div", "container cita-wrap");
  wrap.appendChild(el("h2", "section-title", "Herramientas opcionales"));

  if (mostrarCita) {
    wrap.appendChild(construirCitaProtocolo(config));
  }
  if (mostrarPrueba) {
    wrap.appendChild(construirPruebaConexion(config));
  }

  container.replaceChildren(wrap);
}
