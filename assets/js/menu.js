// Carta virtual con carrito que envía el pedido a WhatsApp.
// Lee los datos del restaurante desde el JSON indicado en data-menu.

const menuUrl = document.currentScript.dataset.menu;
const cart = new Map(); // id -> { item, qty }
let restaurant;

const $ = (id) => document.getElementById(id);
const money = (n) => `${restaurant.currency} ${n.toFixed(2)}`;

const loadMenu = async () => {
  const response = await fetch(menuUrl);
  if (!response.ok) throw new Error(`No se pudo cargar la carta (${response.status})`);
  return response.json();
};

const renderHeader = () => {
  document.title = `Carta — ${restaurant.name}`;
  $("r-name").textContent = restaurant.name;
  $("r-tagline").textContent = restaurant.tagline ?? "";
};

const renderMenu = (categories) => {
  $("cats").innerHTML = categories
    .map((c, i) => `<a href="#cat-${i}">${c.name}</a>`)
    .join("");

  $("menu").innerHTML = categories
    .map((c, i) => `
      <section id="cat-${i}">
        <h2>${c.name}</h2>
        ${c.items.map((item) => `
          <article class="item">
            ${item.image ? `<img src="${item.image}" alt="" width="88" height="88" loading="lazy">` : ""}
            <div class="item__info">
              <h3>${item.name}</h3>
              <p>${item.description ?? ""}</p>
              <strong>${money(item.price)}</strong>
            </div>
            <div class="qty" data-id="${item.id}">
              <button type="button" data-action="remove" aria-label="Quitar">−</button>
              <span>0</span>
              <button type="button" data-action="add" aria-label="Agregar">+</button>
            </div>
          </article>`).join("")}
      </section>`)
    .join("");
};

const cartTotals = () => {
  let count = 0;
  let total = 0;
  for (const { item, qty } of cart.values()) {
    count += qty;
    total += item.price * qty;
  }
  return { count, total };
};

const updateCartUi = () => {
  const { count, total } = cartTotals();
  $("cart-bar").hidden = count === 0;
  $("cart-count").textContent = `${count} producto${count === 1 ? "" : "s"}`;
  $("cart-total").textContent = money(total);

  document.querySelectorAll(".qty").forEach((el) => {
    el.querySelector("span").textContent = cart.get(el.dataset.id)?.qty ?? 0;
  });
};

const changeQty = (item, delta) => {
  const qty = (cart.get(item.id)?.qty ?? 0) + delta;
  if (qty <= 0) cart.delete(item.id);
  else cart.set(item.id, { item, qty });
  updateCartUi();
};

const openCheckout = () => {
  const { total } = cartTotals();
  $("cart-list").innerHTML = [...cart.values()]
    .map(({ item, qty }) => `<li><span>${qty} × ${item.name}</span><span>${money(item.price * qty)}</span></li>`)
    .join("");
  $("checkout-total").textContent = money(total);
  $("checkout").showModal();
};

const buildWhatsAppMessage = (form) => {
  const data = new FormData(form);
  const lines = [...cart.values()].map(
    ({ item, qty }) => `• ${qty} × ${item.name} — ${money(item.price * qty)}`
  );
  const parts = [
    `*Nuevo pedido — ${restaurant.name}*`,
    "",
    ...lines,
    "",
    `*Total: ${money(cartTotals().total)}*`,
    "",
    `Nombre: ${data.get("name")}`,
    `Entrega: ${data.get("mode")}`,
  ];
  if (data.get("mode") === "Delivery") parts.push(`Dirección: ${data.get("address")}`);
  if (data.get("notes")) parts.push(`Notas: ${data.get("notes")}`);
  return parts.join("\n");
};

const bindEvents = (itemsById) => {
  $("menu").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = itemsById.get(button.parentElement.dataset.id);
    changeQty(item, button.dataset.action === "add" ? 1 : -1);
  });

  $("cart-bar").addEventListener("click", openCheckout);
  $("close-checkout").addEventListener("click", () => $("checkout").close());

  const form = $("checkout-form");
  const addressInput = form.elements.address;
  const syncAddress = () => {
    const isDelivery = form.elements.mode.value === "Delivery";
    $("address-field").hidden = !isDelivery;
    addressInput.required = isDelivery;
  };
  form.addEventListener("change", syncAddress);
  syncAddress();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = encodeURIComponent(buildWhatsAppMessage(form));
    window.open(`https://wa.me/${restaurant.whatsapp}?text=${text}`, "_blank");
  });
};

const init = async () => {
  try {
    const data = await loadMenu();
    restaurant = data.restaurant;
    const itemsById = new Map(data.categories.flatMap((c) => c.items).map((i) => [i.id, i]));
    renderHeader();
    renderMenu(data.categories);
    bindEvents(itemsById);
    updateCartUi();
  } catch (error) {
    $("r-name").textContent = "No pudimos cargar la carta";
    $("r-tagline").textContent = error.message;
  }
};

init();
