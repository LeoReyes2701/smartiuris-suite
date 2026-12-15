// Sección de inicio: título, subtítulo y tres tarjetas de acceso.
// Contrato: export function render(container, config). Sin dependencias.

const STYLE_ID = "inicio-css";

const CSS = `
.inicio-subtitle { margin: 0.25rem 0 1.5rem; opacity: 0.85; }
.inicio-card-desc { margin: 0.5rem 0 1rem; }
.inicio-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
.inicio-card .note { margin-top: 0.75rem; }
`;

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function buildIajurissCard(cfg) {
  const card = el("article", "card inicio-card");
  card.appendChild(el("h2", "", "IAJURISS"));
  card.appendChild(el("p", "inicio-card-desc", "IA jurídica venezolana de terceros"));

  const actions = el("div", "inicio-actions");
  const link = el("a", "btn btn-primary", "Abrir IAJURISS");
  link.href = cfg.iajuriss.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  actions.appendChild(link);
  card.appendChild(actions);
  return card;
}

function buildLogseqCard(cfg) {
  const version = cfg.logseq.version;
  const graph = cfg.logseq.graph;

  const card = el("article", "card inicio-card");
  card.appendChild(el("h2", "", "Logseq"));
  card.appendChild(el("p", "inicio-card-desc", `App de escritorio, versión ${version}.`));

  const note = el("div", "note hidden");
  note.setAttribute("role", "status");
  note.textContent =
    `Si Logseq no se abrió: ábrelo manualmente (versión ${version}), carga el grafo «${graph}» y vuelve aquí. ` +
    "Chrome puede pedir permiso para abrir Logseq: elige Abrir.";

  const actions = el("div", "inicio-actions");
  const btn = el("button", "btn btn-primary", "Abrir Logseq");
  btn.type = "button";

  btn.addEventListener("click", () => {
    note.classList.add("hidden");

    let perdioFoco = false;
    const onBlur = () => { perdioFoco = true; };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") perdioFoco = true;
    };
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);

    // Se asigna dentro del manejador del clic, sin setTimeout antes.
    window.location.href = "logseq://graph/" + encodeURIComponent(graph);

    setTimeout(() => {
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      if (!perdioFoco) note.classList.remove("hidden");
    }, 2000);
  });

  actions.appendChild(btn);
  card.appendChild(actions);
  card.appendChild(note);
  return card;
}

function buildCursoCard(cfg) {
  const url = (cfg.curso && cfg.curso.url) || "";

  const card = el("article", "card inicio-card");
  card.appendChild(el("h2", "", "Curso de LegalTech"));
  card.appendChild(el("p", "inicio-card-desc", "Curso de LegalTech (Kajabi)"));

  const actions = el("div", "inicio-actions");
  if (url) {
    const link = el("a", "btn btn-primary", "Abrir curso");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    actions.appendChild(link);
  } else {
    const btn = el("button", "btn btn-secondary", "Próximamente");
    btn.type = "button";
    btn.disabled = true;
    actions.appendChild(btn);
  }
  card.appendChild(actions);
  return card;
}

export function render(container, config) {
  ensureStyle();
  container.replaceChildren();

  const wrap = el("div", "container");
  wrap.appendChild(el("h1", "section-title", "SmartIuris Suite"));
  wrap.appendChild(
    el("p", "inicio-subtitle", "Ponslink Software · solución para estudiantes del último año de Derecho")
  );

  const grid = el("div", "card-grid");
  grid.appendChild(buildIajurissCard(config));
  grid.appendChild(buildLogseqCard(config));
  grid.appendChild(buildCursoCard(config));
  wrap.appendChild(grid);

  container.appendChild(wrap);
}
