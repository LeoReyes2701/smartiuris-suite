// Sección #arquitectura: diagrama SVG inline (sin dependencias, sin red).
const STYLE_ID = "arq-style";
const SVG_NS = "http://www.w3.org/2000/svg";

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .arq-wrap { padding-bottom: 1rem; }
    .arq-diagrama { width: 100%; height: auto; display: block; max-width: 1020px; }
    .arq-caja { fill: #ffffff; stroke: #13273f; stroke-width: 2.5; }
    .arq-caja-curso { fill: #ffedea; stroke: #4e0000; stroke-width: 2; }
    .arq-titulo { font-size: 22px; font-weight: 700; fill: #13273f; }
    .arq-titulo-curso { font-size: 19px; font-weight: 700; fill: #4e0000; }
    .arq-sub { font-size: 16px; fill: #334155; }
    .arq-rotulo { font-size: 16px; font-style: italic; fill: #334155; }
    .arq-nota { font-size: 14px; font-style: italic; fill: #334155; }
    .arq-flecha { stroke: #13273f; stroke-width: 2.5; fill: none; }
    .arq-punteada { stroke: #4e0000; stroke-width: 2; stroke-dasharray: 6 6; fill: none; }
    .arq-cabeza { fill: #13273f; }
  `;
  document.head.appendChild(style);
}

function svgEl(name, attrs) {
  const node = document.createElementNS(SVG_NS, name);
  Object.keys(attrs || {}).forEach((key) => node.setAttribute(key, String(attrs[key])));
  return node;
}

// Dibuja una caja redondeada con líneas de texto centradas.
// lines: [{ text, cls }]
function addCaja(svg, x, y, w, h, boxCls, lines) {
  svg.appendChild(svgEl("rect", { x, y, width: w, height: h, rx: 12, class: boxCls }));
  const cx = x + w / 2;
  const lineH = 26;
  const startY = y + h / 2 - ((lines.length - 1) * lineH) / 2 + 7;
  const text = svgEl("text", { x: cx, y: startY, "text-anchor": "middle" });
  lines.forEach((linea, i) => {
    const tspan = svgEl("tspan", { x: cx, dy: i === 0 ? 0 : lineH, class: linea.cls });
    tspan.textContent = linea.text;
    text.appendChild(tspan);
  });
  svg.appendChild(text);
}

// Texto de varias líneas (rótulos de flechas y notas). lines: [string]
function addTexto(svg, x, y, lines, cls, anchor) {
  const text = svgEl("text", { x, y, "text-anchor": anchor || "middle", class: cls });
  lines.forEach((linea, i) => {
    const tspan = svgEl("tspan", { x, dy: i === 0 ? 0 : 20 });
    tspan.textContent = linea;
    text.appendChild(tspan);
  });
  svg.appendChild(text);
}

// Rótulo de la flecha extensión -> Logseq, según config.integrationMode.
function rotuloIntegracion(config) {
  if (config.integrationMode === "http-api") {
    const url = (config.logseq && config.logseq.httpApiUrl) || "";
    const hostPuerto = url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    return hostPuerto
      ? ["API HTTP local con token", "(" + hostPuerto + ")"]
      : ["API HTTP local con token"];
  }
  return ["enlace logseq://"];
}

function buildDiagrama(config) {
  const rotulos = rotuloIntegracion(config);
  const version = config.logseq && config.logseq.version ? config.logseq.version : "";
  const nombreClipper =
    config.clipper && config.clipper.nombre ? config.clipper.nombre : "Send To Logseq";

  const descripcion =
    "Diagrama de arquitectura: IAJURISS (app de terceros) envía el texto seleccionado a " +
    nombreClipper + " (extensión del navegador; clic derecho sobre el texto). " +
    nombreClipper + " envía a Logseq " + version + " (grafo local en Markdown) mediante " +
    rotulos.join(" ") + ", un bloque con texto, etiqueta y URL. " +
    "El curso virtual de LegalTech (Kajabi) enseña el proceso.";

  const svg = svgEl("svg", {
    class: "arq-diagrama",
    viewBox: "0 0 1020 270",
    role: "img",
    "aria-label": descripcion,
    xmlns: SVG_NS,
  });

  // Marcador de punta de flecha
  const defs = svgEl("defs", {});
  const marker = svgEl("marker", {
    id: "arq-cabeza-flecha",
    markerWidth: 10,
    markerHeight: 10,
    refX: 9,
    refY: 5,
    orient: "auto",
    markerUnits: "strokeWidth",
  });
  marker.appendChild(svgEl("path", { d: "M0,0 L10,5 L0,10 z", class: "arq-cabeza" }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  const yCadena = 130;
  const hCadena = 120;
  const yFlecha = yCadena + hCadena / 2;

  // Curso virtual (encima de Send To Logseq), unido con línea punteada
  addCaja(svg, 170, 16, 430, 60, "arq-caja-curso", [
    { text: "Curso virtual de LegalTech (Kajabi)", cls: "arq-titulo-curso" },
  ]);
  svg.appendChild(svgEl("line", { x1: 385, y1: yCadena, x2: 385, y2: 76, class: "arq-punteada" }));
  addTexto(svg, 397, 110, ["enseña el proceso"], "arq-rotulo", "start");

  // IAJURISS -> Send To Logseq (extensión)
  addCaja(svg, 10, yCadena, 190, hCadena, "arq-caja", [
    { text: "IAJURISS", cls: "arq-titulo" },
    { text: "(app de terceros)", cls: "arq-sub" },
  ]);
  svg.appendChild(svgEl("line", {
    x1: 200, y1: yFlecha, x2: 238, y2: yFlecha,
    class: "arq-flecha", "marker-end": "url(#arq-cabeza-flecha)",
  }));

  addCaja(svg, 240, yCadena, 290, hCadena, "arq-caja", [
    { text: nombreClipper, cls: "arq-titulo" },
    { text: "(extensión; clic derecho sobre", cls: "arq-sub" },
    { text: "el texto seleccionado)", cls: "arq-sub" },
  ]);

  // Send To Logseq -> Logseq (API HTTP local o enlace logseq://)
  svg.appendChild(svgEl("line", {
    x1: 530, y1: yFlecha, x2: 758, y2: yFlecha,
    class: "arq-flecha", "marker-end": "url(#arq-cabeza-flecha)",
  }));
  const yRotuloInicio = yFlecha - 10 - (rotulos.length - 1) * 20;
  addTexto(svg, 645, yRotuloInicio, rotulos, "arq-rotulo");
  addTexto(svg, 645, yFlecha + 26, ["bloque con texto,", "etiqueta y URL"], "arq-nota");

  addCaja(svg, 760, yCadena, 250, hCadena, "arq-caja", [
    { text: "Logseq " + version, cls: "arq-titulo" },
    { text: "(grafo local en Markdown)", cls: "arq-sub" },
  ]);

  return svg;
}

export function render(container, config) {
  ensureStyle();

  const wrap = document.createElement("div");
  wrap.className = "container arq-wrap";

  const titulo = document.createElement("h2");
  titulo.className = "section-title";
  titulo.textContent = "Arquitectura";
  wrap.appendChild(titulo);

  wrap.appendChild(buildDiagrama(config));

  container.replaceChildren(wrap);
}
