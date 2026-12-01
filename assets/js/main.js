// YaPediste? — interacciones de la página principal.

// WhatsApp comercial: código de país + número, sin "+" ni espacios.
const SALES_WHATSAPP = "51992309823";

const waLink = (message) =>
  `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(message)}`;

// Todos los enlaces con data-wa abren WhatsApp con su propio mensaje.
document.querySelectorAll("[data-wa]").forEach((link) => {
  link.href = waLink(link.dataset.wa);
  link.target = "_blank";
  link.rel = "noopener";
  // Consultas directas por WhatsApp (sin formulario): evento Contact del Pixel de Meta.
  if (!("lead" in link.dataset)) {
    link.addEventListener("click", () => {
      if (typeof window.fbq === "function") window.fbq("track", "Contact");
    });
  }
});

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Menú en celular.
const toggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("site-nav");
const setMenu = (open) => {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector(".sr-only").textContent = open ? "Cerrar menú" : "Abrir menú";
  nav.classList.toggle("is-open", open);
};
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

// Sombra del encabezado al hacer scroll.
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// La animación del celular corre solo mientras se ve (ahorra batería).
const stage = document.querySelector(".hero__stage");
if (stage && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    stage.classList.toggle("is-playing", entry.isIntersecting);
  }, { threshold: 0.2 }).observe(stage);
} else if (stage) {
  stage.classList.add("is-playing");
}

// Formulario de interesados: los botones con data-lead lo abren y, al enviarlo,
// se abre WhatsApp con los datos del negocio. Sin JavaScript, el enlace data-wa sigue funcionando.
const leadDialog = document.getElementById("lead");
const leadForm = document.getElementById("lead-form");
const leadError = document.getElementById("lead-error");
const PLAN_BY_LEAD = {
  1: "1 página (S/299 al año)",
  2: "2 páginas (S/508 al año)",
  3: "3 páginas (S/672 al año)",
};

const openLead = (plan) => {
  leadForm.elements.plan.value = PLAN_BY_LEAD[plan] ?? leadForm.elements.plan.options[0].value;
  leadDialog.showModal();
  leadForm.elements.nombre.focus();
};

const markInvalidFields = () => {
  let firstInvalid = null;
  leadForm.querySelectorAll("input, select").forEach((input) => {
    const field = input.closest(".field");
    const invalid = !input.checkValidity();
    if (input.type === "radio") {
      field.classList.toggle("is-invalid", invalid);
    } else {
      input.classList.toggle("is-invalid", invalid);
      input.setAttribute("aria-invalid", String(invalid));
    }
    if (invalid && !firstInvalid) firstInvalid = input;
  });
  return firstInvalid;
};

// Sin emojis: el redireccionamiento de wa.me puede dañarlos y llegar como "�".
const buildLeadMessage = (data) => [
  "Hola, quiero mi carta digital de YaPediste?",
  "",
  `*Nombre:* ${data.get("nombre").trim()}`,
  `*Celular:* ${data.get("celular").trim()}`,
  `*Negocio:* ${data.get("negocio").trim()}`,
  `*Tipo de comida:* ${data.get("tipo")}`,
  `*Ubicación:* ${data.get("ubicacion").trim()}`,
  `*Delivery:* ${data.get("delivery")}`,
  `*Plan:* ${data.get("plan")}`,
].join("\n");

if (leadDialog && typeof leadDialog.showModal === "function") {
  document.querySelectorAll("[data-lead]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openLead(link.dataset.lead);
    });
  });

  leadDialog.querySelector("[data-lead-close]").addEventListener("click", () => leadDialog.close());
  leadDialog.addEventListener("click", (event) => {
    if (event.target === leadDialog) leadDialog.close();
  });
  // Tras el primer intento, revalida al escribir y oculta el aviso cuando todo está completo.
  leadForm.addEventListener("input", () => {
    if (!leadError.hidden) leadError.hidden = !markInvalidFields();
  });

  leadForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const firstInvalid = markInvalidFields();
    leadError.hidden = !firstInvalid;
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const data = new FormData(leadForm);
    // Medición: si el Pixel de Meta está instalado, registra el interesado como "Lead".
    if (typeof window.fbq === "function") {
      window.fbq("track", "Lead", { content_name: data.get("plan"), content_category: data.get("tipo") });
    }

    const url = waLink(buildLeadMessage(data));
    // Con "noopener" window.open siempre devuelve null, por eso se corta el opener a mano.
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.href = url;
    leadDialog.close();
    leadForm.reset();
  });
}
