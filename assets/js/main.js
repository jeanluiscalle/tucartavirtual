// YaPediste? — interacciones de la página principal.

// WhatsApp comercial: código de país + número, sin "+" ni espacios.
const SALES_WHATSAPP = "51930372417";

const waLink = (message) =>
  `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(message)}`;

// Todos los enlaces con data-wa abren WhatsApp con su propio mensaje.
document.querySelectorAll("[data-wa]").forEach((link) => {
  link.href = waLink(link.dataset.wa);
  link.target = "_blank";
  link.rel = "noopener";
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
