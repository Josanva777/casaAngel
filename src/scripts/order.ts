import {
  changeQuantity,
  countItems,
  DELIVERY,
  MAX_PER_ITEM,
  orderMessage,
  parseOrder,
  whatsappUrl,
  type Order,
  type OrderProduct,
} from "../domain/order.ts";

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

/** Muestra la *negrita* de WhatsApp como se verá en el chat. Usa nodos de texto, nunca HTML. */
function previewNodes(text: string): (string | HTMLElement)[] {
  return text.split(/(\*[^*\n]+\*)/).map((part) => {
    if (!/^\*[^*]+\*$/.test(part)) return part;
    const bold = document.createElement("strong");
    bold.textContent = part.slice(1, -1);
    return bold;
  });
}

function setupOrder(form: HTMLFormElement): void {
  const find = <T extends Element>(selector: string): T => {
    const element = form.querySelector<T>(selector);
    if (!element) throw new Error(`Falta ${selector} en el formulario de pedido`);
    return element;
  };

  const products = JSON.parse(form.dataset["products"] ?? "[]") as OrderProduct[];
  const phone = form.dataset["phone"] ?? "";
  const message = find<HTMLElement>("[data-message]");
  const emptyMessage = message.textContent;
  const send = find<HTMLAnchorElement>("[data-send]");
  const sendLabel = find<HTMLElement>("[data-send-label]");
  const address = find<HTMLElement>("[data-address]");
  const rows = [...form.querySelectorAll<HTMLElement>("[data-product]")];
  const addButtons = [...document.querySelectorAll<HTMLButtonElement>("[data-add]")];
  const counter = document.querySelector<HTMLElement>("[data-order-count]");
  const fields = {
    name: find<HTMLInputElement>("[name=name]"),
    address: find<HTMLInputElement>("[name=address]"),
    payment: find<HTMLInputElement>("[name=payment]"),
    notes: find<HTMLTextAreaElement>("[name=notes]"),
  };

  let order = parseOrder(storage.read(), products);

  const render = () => {
    const text = orderMessage(order, products);
    message.replaceChildren(...previewNodes(text || emptyMessage));
    send.href = whatsappUrl(phone, text);
    sendLabel.textContent = text ? "Enviar por WhatsApp" : "Escribir por WhatsApp";
    address.hidden = order.delivery === DELIVERY.PICKUP;
    fields.address.required = !address.hidden;

    for (const row of rows) {
      const quantity = order.quantities[row.dataset["product"] ?? ""] ?? 0;
      row.querySelector("output")!.value = String(quantity);
      row.querySelector<HTMLButtonElement>('[data-step="-1"]')!.disabled = quantity === 0;
      row.querySelector<HTMLButtonElement>('[data-step="1"]')!.disabled = quantity === MAX_PER_ITEM;
    }

    for (const button of addButtons) {
      const quantity = order.quantities[button.dataset["add"] ?? ""] ?? 0;
      button.querySelector("[data-add-count]")!.textContent = quantity > 0 ? String(quantity) : "+";
      button.disabled = quantity === MAX_PER_ITEM;
    }

    if (counter) {
      const count = countItems(order);
      counter.hidden = count === 0;
      counter.textContent = String(count);
    }
  };

  const update = (next: Order) => {
    order = next;
    storage.write(order);
    render();
  };

  fields.name.value = order.name;
  fields.address.value = order.address;
  fields.payment.value = order.payment;
  fields.notes.value = order.notes;
  find<HTMLInputElement>(`[name=delivery][value=${order.delivery}]`).checked = true;

  form.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("[data-step]");
    const id = button?.closest<HTMLElement>("[data-product]")?.dataset["product"];
    if (button && id) update(changeQuantity(order, id, Number(button.dataset["step"])));
  });

  form.addEventListener("input", () => {
    const pickup = new FormData(form).get("delivery") === DELIVERY.PICKUP;
    update({
      ...order,
      delivery: pickup ? DELIVERY.PICKUP : DELIVERY.DELIVERY,
      name: fields.name.value,
      address: fields.address.value,
      payment: fields.payment.value,
      notes: fields.notes.value,
    });
  });

  form.addEventListener("submit", (event) => event.preventDefault());

  /* Sin hamburguesas es un chat normal; con pedido, primero tienen que estar los datos. */
  send.addEventListener("click", (event) => {
    if (countItems(order) > 0 && !form.reportValidity()) event.preventDefault();
  });

  for (const button of addButtons) {
    button.addEventListener("click", () => {
      const id = button.dataset["add"];
      if (id) update(changeQuantity(order, id, 1));
    });
  }

  render();
}

const form = document.querySelector<HTMLFormElement>("#order-form");
if (form) setupOrder(form);
