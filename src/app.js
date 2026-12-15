import { config } from "./config.js";
import * as inicio from "./sections/inicio.js";
import * as recorrido from "./sections/recorrido.js";
import * as cita from "./sections/cita.js";
import * as arquitectura from "./sections/arquitectura.js";

const secciones = [
  { modulo: inicio, id: "inicio", nombre: "inicio" },
  { modulo: recorrido, id: "asi-funciona", nombre: "recorrido" },
  { modulo: cita, id: "cita", nombre: "cita" },
  { modulo: arquitectura, id: "arquitectura", nombre: "arquitectura" },
];

function mostrarError(contenedor, nombre, error) {
  console.error(`[SmartIuris] Falló la sección "${nombre}":`, error);
  const aviso = document.createElement("div");
  aviso.className = "warn";
  aviso.setAttribute("role", "alert");
  const titulo = document.createElement("strong");
  titulo.textContent = `No se pudo cargar la sección "${nombre}".`;
  const detalle = document.createElement("div");
  detalle.textContent = error && error.message ? error.message : String(error);
  aviso.append(titulo, detalle);
  contenedor.appendChild(aviso);
}

async function renderSecciones() {
  // Cada sección va aislada: si una falla (síncrona o asíncrona), las demás siguen cargando.
  await Promise.all(
    secciones.map(async ({ modulo, id, nombre }) => {
      const contenedor = document.getElementById(id);
      if (!contenedor) {
        console.error(`[SmartIuris] No existe el contenedor #${id} en index.html`);
        return;
      }
      try {
        if (!modulo || typeof modulo.render !== "function") {
          throw new Error(`El módulo "${nombre}" no exporta render(container, config).`);
        }
        await modulo.render(contenedor, config);
      } catch (error) {
        mostrarError(contenedor, nombre, error);
      }
    })
  );
  ocultarEnlaceCitaSiOculta();
}

function ocultarEnlaceCitaSiOculta() {
  const cita = document.getElementById("cita");
  if (!cita || !cita.hasAttribute("hidden")) return;
  const enlace = document.querySelector('a[href="#cita"]');
  if (enlace) enlace.style.display = "none";
}

function iniciarModoPresentacion() {
  const boton = document.getElementById("btn-presentacion");
  if (!boton) {
    console.error("[SmartIuris] No existe el botón #btn-presentacion");
    return;
  }
  boton.addEventListener("click", () => {
    const activo = !document.body.classList.contains("presentacion");
    document.body.classList.toggle("presentacion", activo);
    boton.setAttribute("aria-pressed", String(activo));
    boton.textContent = activo ? "Salir de presentación" : "Modo presentación";
    document.dispatchEvent(
      new CustomEvent("modo-presentacion", { detail: { activo } })
    );
  });
}

renderSecciones();
iniciarModoPresentacion();
