import {
  asDelivery,
  changeQuantity,
  countItems,
  DELIVERY,
  formatPrice,
  includesKind,
  isStepComplete,
  KIND,
  MAX_PER_ITEM,
  orderMessage,
  parseOrder,
  pendingStep,
  STEP,
  STEPS,
  subtotalOf,
  totalOf,
  whatsappUrl,
  type Order,
  type OrderProduct,
  type Step,
} from "../domain/order.ts";
import { fly } from "./flight.ts";

const STORAGE_KEY = "casa-angel:pedido";

/** En modo privado el almacenamiento puede fallar: el pedido funciona igual, solo no se recuerda. */
const storage = {
  read(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  },
  write(order: Order): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    } catch {
      /* sin almacenamiento */
    }
  },
};

const element = (tag: "strong" | "span", text: string, className = ""): HTMLElement => {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
};

/**
 * Muestra el mensaje como se verá en el chat: la *negrita* de WhatsApp y una línea que brilla
 * donde todavía falta un dato. Usa nodos de texto, nunca HTML.
 */
function previewNodes(text: string): (string | HTMLElement)[] {
  return text.split("\n").flatMap((line, index) => {
    const nodes = line
      .split(/(\*[^*]+\*)/)
      .map((part) => (/^\*[^*]+\*$/.test(part) ? element("strong", part.slice(1, -1)) : part));
    const pending = line.endsWith(":* ") ? [element("span", "", "pending")] : [];
    return [index > 0 ? "\n" : "", ...nodes, ...pending];
  });
}

function setupOrder(form: HTMLFormElement): void {
  const find = <T extends Element>(selector: string): T => {
    const found = form.querySelector<T>(selector);
    if (!found) throw new Error(`Falta ${selector} en el formulario de pedido`);
    return found;
  };
  const findAll = <T extends Element>(selector: string): T[] => [...form.querySelectorAll<T>(selector)];

  const products = JSON.parse(form.dataset["products"] ?? "[]") as OrderProduct[];
  const phone = form.dataset["phone"] ?? "";
  const urbanFee = Number(form.dataset["urbanFee"]);
  const message = find<HTMLElement>("[data-message]");
  const emptyMessage = message.textContent;
  const send = find<HTMLAnchorElement>("[data-send]");
  const next = find<HTMLButtonElement>("[data-next]");
  const back = find<HTMLButtonElement>("[data-back]");
  const hint = find<HTMLElement>("[data-hint]");
  const total = find<HTMLElement>("[data-total]");
  const totalLabel = find<HTMLElement>("[data-total-label]");
  const address = find<HTMLElement>("[data-address]");
  const otherPayment = find<HTMLElement>("[data-payment-other]");
  const other = find<HTMLInputElement>("[data-other]");
  const tabs = findAll<HTMLButtonElement>("[data-go]");
  const panels = findAll<HTMLElement>("[data-panel]");
  const rows = findAll<HTMLElement>("[data-product]");
  const variants = findAll<HTMLElement>("[data-variants]");
  const badges = findAll<HTMLElement>("[data-burger-count]");
  const methods = findAll<HTMLInputElement>("[name=method]");
  const addButtons = [...document.querySelectorAll<HTMLButtonElement>("[data-add]")];
  const cart = document.querySelector<HTMLElement>("[data-cart]");
  const fields = {
    name: find<HTMLInputElement>("[name=name]"),
    address: find<HTMLInputElement>("[name=address]"),
    payment: find<HTMLInputElement>("[name=payment]"),
    notes: find<HTMLTextAreaElement>("[name=notes]"),
  };

  let order = parseOrder(storage.read(), products);
  let step: Step = STEP.BURGERS;
  /** Hasta dónde llegó: un paso opcional se marca como hecho recién cuando se lo pasa. */
  let furthest = 0;

  const quantityOf = (productId = "") => order.quantities[productId] ?? 0;

  const render = () => {
    const text = orderMessage(order, products, urbanFee);
    message.replaceChildren(...(text ? previewNodes(text) : [emptyMessage]));
    message.toggleAttribute("data-written", text !== "");
    send.href = whatsappUrl(phone, text);

    const pickup = order.delivery === DELIVERY.PICKUP;
    address.hidden = pickup;
    fields.address.required = !pickup;
    otherPayment.hidden = !other.checked;
    fields.payment.required = other.checked;
    const { label, amount } = totalOf(order, products, urbanFee);
    total.textContent = formatPrice(amount);
    totalLabel.textContent = label;

    for (const row of rows) {
      const quantity = quantityOf(row.dataset["product"]);
      row.toggleAttribute("data-chosen", quantity > 0);
      row.querySelector("output")!.value = String(quantity);
      row.querySelector<HTMLButtonElement>('[data-step="-1"]')!.disabled = quantity === 0;
      row.querySelector<HTMLButtonElement>('[data-step="1"]')!.disabled = quantity === MAX_PER_ITEM;
    }

    variants.forEach((group, index) => {
      const rowsInGroup = [...group.querySelectorAll<HTMLElement>("[data-product]")];
      const count = rowsInGroup.reduce((sum, row) => sum + quantityOf(row.dataset["product"]), 0);
      const badge = badges[index]!;
      badge.hidden = count === 0;
      badge.textContent = String(count);
    });

    for (const button of addButtons) {
      const quantity = quantityOf(button.dataset["add"]);
      button.querySelector("[data-add-count]")!.textContent = quantity > 0 ? String(quantity) : "+";
      button.disabled = quantity === MAX_PER_ITEM;
    }

    renderTabs();
  };

  const isStepDone = (target: Step) =>
    target === STEP.DRINKS
      ? furthest > STEPS.indexOf(target) || includesKind(order, products, KIND.DRINK)
      : isStepComplete(order, target, products);

  const renderTabs = () => {
    for (const tab of tabs) {
      const target = tab.dataset["go"] as Step;
      tab.toggleAttribute("data-done", isStepDone(target));
      if (target === step) tab.setAttribute("aria-current", "step");
      else tab.removeAttribute("aria-current");
    }
  };

  const renderCart = () => {
    if (!cart) return;
    const count = countItems(order);
    cart.toggleAttribute("data-filled", count > 0);
    cart.querySelector("[data-cart-count]")!.textContent = String(count);
    cart.querySelector("[data-cart-total]")!.textContent = formatPrice(subtotalOf(order, products));
  };

  const update = (nextOrder: Order) => {
    order = nextOrder;
    hint.textContent = "";
    storage.write(order);
    render();
  };

  const burgerOf = (productId: string) =>
    rows.find((row) => row.dataset["product"] === productId)?.closest<HTMLElement>("[data-variants]")?.dataset["variants"];

  /** El encabezado cambia cuando el producto aterriza; el pedido ya quedó guardado antes. */
  const add = async (productId: string, button: Element) => {
    update(changeQuantity(order, productId, 1));
    const art =
      button.closest("[data-product], article")?.querySelector<HTMLElement>("[data-art]") ??
      find<HTMLElement>(`[name=burger][value="${burgerOf(productId)}"] + * img`);
    if (cart) await fly(art, button, cart);
    renderCart();
  };

  const pickBurger = (burgerId: string) => {
    find<HTMLInputElement>(`[name=burger][value="${burgerId}"]`).checked = true;
    for (const group of variants) group.hidden = group.dataset["variants"] !== burgerId;
  };

  const showStep = (target: Step) => {
    step = target;
    const position = STEPS.indexOf(step);
    furthest = Math.max(furthest, position);
    hint.textContent = "";
    for (const panel of panels) {
      const index = STEPS.indexOf(panel.dataset["panel"] as Step);
      /* Como atributo: los estilos lo usan aunque el navegador todavía no conozca `inert`. */
      panel.toggleAttribute("inert", index !== position);
      panel.toggleAttribute("data-passed", index < position);
    }
    renderTabs();
    const last = position === STEPS.length - 1;
    back.hidden = position === 0;
    next.hidden = last;
    send.hidden = !last;
  };

  /** Cambia de paso por una acción del cliente: lleva el foco al título para que se anuncie. */
  const goTo = (target: Step) => {
    showStep(target);
    find<HTMLElement>(`#step-${target}`).focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView();
  };

  /** Avisa qué falta en el paso y pone el foco ahí. */
  const explainMissing = () => {
    if (step === STEP.BURGERS) {
      hint.textContent = "Agrega al menos una hamburguesa con el botón +.";
      return;
    }
    const inputs = findAll<HTMLInputElement>(`[data-panel=${step}] :is(input, textarea)`);
    inputs.find((input) => !input.closest("[hidden]") && !input.checkValidity())?.focus();
    hint.textContent =
      step === STEP.DELIVERY
        ? `Completa tu nombre${order.delivery === DELIVERY.PICKUP ? "" : " y la dirección de entrega"}.`
        : "Elige cómo prefieres pagar.";
  };

  const advance = () => {
    if (!isStepComplete(order, step, products)) explainMissing();
    else goTo(STEPS[STEPS.indexOf(step) + 1] ?? step);
  };

  const readFields = () => {
    const data = new FormData(form);
    const method = methods.find(({ checked }) => checked);
    update({
      ...order,
      delivery: asDelivery(data.get("delivery")),
      name: fields.name.value,
      address: fields.address.value,
      payment: method && method !== other ? method.value : fields.payment.value,
      notes: fields.notes.value,
    });
  };

  fields.name.value = order.name;
  fields.address.value = order.address;
  fields.notes.value = order.notes;
  find<HTMLInputElement>(`[name=delivery][value=${order.delivery}]`).checked = true;
  const savedMethod = methods.find(({ value }) => value !== "" && value === order.payment);
  if (savedMethod) savedMethod.checked = true;
  else if (order.payment) {
    other.checked = true;
    fields.payment.value = order.payment;
  }

  form.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!button) return;
    const productId = button.closest<HTMLElement>("[data-product]")?.dataset["product"];
    if (productId && button.dataset["step"] === "1") void add(productId, button);
    else if (productId) {
      update(changeQuantity(order, productId, -1));
      renderCart();
    }
    else if (button === next) advance();
    else if (button === back) goTo(STEPS[STEPS.indexOf(step) - 1] ?? step);
    else if (button.dataset["go"]) goTo(button.dataset["go"] as Step);
  });

  form.addEventListener("input", (event) => {
    const input = event.target as HTMLInputElement;
    if (input.name === "burger") {
      pickBurger(input.value);
      return;
    }
    readFields();
    if (input === other) fields.payment.focus();
  });

  /* Enter en un campo avanza, como en cualquier formulario. */
  form.addEventListener("keydown", (event) => {
    const input = event.target;
    if (event.key !== "Enter" || !(input instanceof HTMLInputElement)) return;
    event.preventDefault();
    if (step === STEP.PAYMENT) send.click();
    else advance();
  });

  form.addEventListener("submit", (event) => event.preventDefault());

  send.addEventListener("click", (event) => {
    const pending = pendingStep(order, products);
    if (!pending) return;
    event.preventDefault();
    if (pending !== step) goTo(pending);
    explainMissing();
  });

  for (const button of addButtons) {
    button.addEventListener("click", () => {
      const id = button.dataset["add"];
      if (!id) return;
      const burger = burgerOf(id);
      if (burger) pickBurger(burger);
      void add(id, button);
    });
  }

  showStep(step);
  render();
  renderCart();
}

const form = document.querySelector<HTMLFormElement>("#order-form");
if (form) setupOrder(form);
