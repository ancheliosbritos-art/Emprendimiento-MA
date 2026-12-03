"use strict";

// Replace with the business WhatsApp number in international format, without "+" or spaces.
const WHATSAPP_NUMBER = "5493435329149";

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");
const contactForm = document.querySelector("#contact-form");
const feedback = document.querySelector("#form-feedback");
const cart = new Map();
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartCount = document.querySelector("#cart-count");
const cartNavLink = document.querySelector("#cart-nav-link");
const cartSummaryCount = document.querySelector("#cart-summary-count");
const cartClear = document.querySelector("#cart-clear");
const cartSend = document.querySelector("#cart-send");
const cartFeedback = document.querySelector("#cart-feedback");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Abrir menú" : "Cerrar menú");
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    navigation.classList.remove("is-open");
  }
});

document.querySelector("#productos").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-product]");
  if (!addButton) return;

  const productCard = addButton.closest(".product-card");
  const productId = productCard.dataset.productId;
  const productName = productCard.querySelector("h3").textContent.trim();
  const product = cart.get(productId) || { name: productName, quantity: 0 };

  if (product.quantity >= 99) {
    cartFeedback.textContent = "Podés agregar hasta 99 unidades del mismo producto.";
    return;
  }

  product.quantity += 1;
  cart.set(productId, product);
  renderCart();
  cartFeedback.textContent = `${productName} agregado al carrito.`;
  document.querySelector("#carrito").scrollIntoView({ behavior: "smooth", block: "start" });
});

cartItems.addEventListener("change", (event) => {
  if (!event.target.matches(".cart-item-quantity")) return;

  const item = event.target.closest(".cart-item");
  const product = cart.get(item.dataset.productId);
  const quantity = event.target.valueAsNumber;

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    event.target.value = product.quantity;
    cartFeedback.textContent = "La cantidad debe ser un número entre 1 y 99.";
    return;
  }

  product.quantity = quantity;
  renderCart();
  cartFeedback.textContent = `Cantidad de ${product.name} actualizada.`;
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-product]");
  if (!removeButton) return;

  const item = removeButton.closest(".cart-item");
  const product = cart.get(item.dataset.productId);
  cart.delete(item.dataset.productId);
  renderCart();
  cartFeedback.textContent = `${product.name} eliminado del carrito.`;
});

cartClear.addEventListener("click", () => {
  cart.clear();
  renderCart();
  cartFeedback.textContent = "El carrito está vacío.";
});

cartSend.addEventListener("click", () => {
  if (cart.size === 0) return;

  if (!WHATSAPP_NUMBER) {
    cartFeedback.textContent = "El WhatsApp del estudio todavía no está configurado. Podés editarlo en script.js.";
    return;
  }

  const orderLines = Array.from(cart.values(), ({ name, quantity }) => `- ${quantity} x ${name}`);
  const text = [
    "¡Hola! Quiero consultar por este pedido:",
    ...orderLines,
    "¿Me confirman el precio y la disponibilidad?"
  ].join("\n");

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
});

function renderCart() {
  const totalQuantity = Array.from(cart.values()).reduce((total, product) => total + product.quantity, 0);
  const fragment = document.createDocumentFragment();

  cart.forEach((product, productId) => {
    const item = document.createElement("li");
    item.className = "cart-item";
    item.dataset.productId = productId;

    const name = document.createElement("span");
    name.className = "cart-item-name";
    name.textContent = product.name;

    const quantity = document.createElement("input");
    quantity.className = "cart-item-quantity";
    quantity.type = "number";
    quantity.min = "1";
    quantity.max = "99";
    quantity.step = "1";
    quantity.value = product.quantity;
    quantity.setAttribute("aria-label", `Cantidad de ${product.name}`);

    const removeButton = document.createElement("button");
    removeButton.className = "cart-remove";
    removeButton.type = "button";
    removeButton.dataset.removeProduct = "";
    removeButton.textContent = "Quitar";
    removeButton.setAttribute("aria-label", `Quitar ${product.name} del carrito`);

    item.append(name, quantity, removeButton);
    fragment.append(item);
  });

  cartItems.replaceChildren(fragment);
  cartCount.textContent = totalQuantity;
  cartNavLink.setAttribute("aria-label", `Carrito de compras, ${totalQuantity} ${totalQuantity === 1 ? "producto" : "productos"}`);
  cartSummaryCount.textContent = `${totalQuantity} ${totalQuantity === 1 ? "producto" : "productos"}`;
  cartEmpty.hidden = cart.size > 0;
  cartClear.disabled = cart.size === 0;
  cartSend.disabled = cart.size === 0;

  document.querySelectorAll("[data-add-product]").forEach((button) => {
    const productId = button.closest(".product-card").dataset.productId;
    button.disabled = (cart.get(productId)?.quantity || 0) >= 99;
  });
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    document.querySelectorAll(".gallery-item").forEach((item) => {
      item.hidden = filter !== "todos" && item.dataset.category !== filter;
    });
  });
});

document.querySelectorAll(".category-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const category = tab.dataset.category;
    document.querySelectorAll(".category-tab").forEach((t) => {
      const isActive = t === tab;
      t.classList.toggle("is-active", isActive);
      t.setAttribute("aria-selected", String(isActive));
    });
    document.querySelectorAll(".product-panel").forEach((panel) => {
      const isActive = panel.dataset.category === category;
      panel.classList.toggle("is-active", isActive);
      panel.hidden = !isActive;
    });
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  if (!WHATSAPP_NUMBER) {
    feedback.textContent = "El WhatsApp del estudio todavía no está configurado. Podés editarlo en script.js.";
    return;
  }

  const formData = new FormData(contactForm);
  const name = formData.get("name").toString().trim();
  const service = formData.get("service").toString();
  const message = formData.get("message").toString().trim();
  const text = [
    `¡Hola! Soy ${name}.`,
    `Quería consultar por: ${service}.`,
    message ? `Mi consulta: ${message}` : ""
  ].filter(Boolean).join("\n");

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
});

document.querySelector("#year").textContent = new Date().getFullYear();
