/* ==========================================================================
   Dimi's Burguer — carrinho
   O navegador guarda só { id: quantidade }. Nomes e preços vêm sempre do
   cardápio (js/cardapio.js), então editar o armazenamento não altera valores.
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "dimis-burguer:carrinho";
  const MAX_QUANTITY = 30;

  // Aceita apenas itens que existem no cardápio, com quantidade inteira dentro do limite.
  function parseCart(raw, catalogById) {
    const cart = new Map();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return cart;
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) return cart;

    Object.entries(data).forEach(([id, quantity]) => {
      if (catalogById.has(id) && Number.isInteger(quantity) && quantity > 0) {
        cart.set(id, Math.min(quantity, MAX_QUANTITY));
      }
    });
    return cart;
  }

  // O armazenamento pode estar bloqueado (modo privado, políticas do navegador):
  // nesse caso o carrinho continua funcionando só enquanto a página estiver aberta.
  function readStorage() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function writeStorage(cart) {
    try {
      if (cart.size === 0) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(cart)));
    } catch {
      // Sem persistência disponível.
    }
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function createControl(className, text, label, action, id) {
    const button = createElement("button", className, text);
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.dataset.action = action;
    button.dataset.id = id;
    return button;
  }

  window.setupDimiCart = ({ catalog, formatPrice, bindWhatsAppLink }) => {
    const select = (name) => document.querySelector(`[data-cart${name}]`);
    const dialog = select("");
    const fab = select("-fab");
    const openers = Array.from(document.querySelectorAll("[data-cart-open]"));
    const headerButton = openers.find((button) => button !== fab);
    const countBadges = document.querySelectorAll("[data-cart-count]");
    const countTexts = document.querySelectorAll("[data-cart-count-text]");
    const list = select("-list");
    const footer = select("-footer");
    const sendLink = select("-send");
    const clearButton = select("-clear");
    const status = select("-status");
    if (!dialog || typeof dialog.showModal !== "function") return;

    const catalogById = new Map(catalog.map((item) => [item.id, item]));
    let cart = parseCart(readStorage(), catalogById);

    // Linhas na ordem do cardápio, com valores em centavos para somar sem erro de arredondamento.
    const getLines = () => catalog
      .filter((item) => cart.has(item.id))
      .map((item) => {
        const quantity = cart.get(item.id);
        return { ...item, quantity, subtotalCents: Math.round(item.price * 100) * quantity };
      });

    const toPrice = (cents) => formatPrice(cents / 100);

    function buildMessage(lines, totalCents) {
      const toText = (line) =>
        `${line.quantity}x ${line.name} (${formatPrice(line.price)}) = ${toPrice(line.subtotalCents)}`;
      const regular = lines.filter((line) => !line.isAddOn).map(toText);
      const addOns = lines.filter((line) => line.isAddOn).map(toText);

      return [
        "Olá, Dimi's Burguer! Quero fazer este pedido:",
        "",
        ...regular,
        ...(addOns.length > 0 ? ["", "Adicionais:", ...addOns] : []),
        "",
        `Total dos itens: ${toPrice(totalCents)}`,
      ].join("\n");
    }

    function createLine(line) {
      const row = createElement("li", "cart__line");

      const stepper = createElement("div", "cart__stepper");
      const decrease = createControl("cart__step", "−", `Diminuir ${line.name}`, "decrease", line.id);
      decrease.disabled = line.quantity <= 1;
      const increase = createControl("cart__step", "+", `Aumentar ${line.name}`, "increase", line.id);
      increase.disabled = line.quantity >= MAX_QUANTITY;
      stepper.append(decrease, createElement("span", "cart__qty", String(line.quantity)), increase);

      const controls = createElement("div", "cart__controls");
      controls.append(stepper, createControl("cart__remove", "Remover", `Remover ${line.name}`, "remove", line.id));

      row.append(
        createElement("p", "cart__name", line.name),
        createElement("p", "cart__unit", `${formatPrice(line.price)} cada`),
        createElement("p", "cart__subtotal", toPrice(line.subtotalCents)),
        controls,
      );
      return row;
    }

    function resetClearButton() {
      delete clearButton.dataset.confirming;
      clearButton.textContent = "Limpar pedido";
    }

    // Toda a interface é derivada do estado "cart".
    function render() {
      const lines = getLines();
      const totalCents = lines.reduce((sum, line) => sum + line.subtotalCents, 0);
      const count = lines.reduce((sum, line) => sum + line.quantity, 0);
      const isEmpty = lines.length === 0;

      fab.hidden = isEmpty;
      document.documentElement.classList.toggle("has-cart", !isEmpty);
      countBadges.forEach((badge) => {
        badge.textContent = String(count);
        badge.hidden = isEmpty;
      });
      const countText = isEmpty ? ": vazio" : `: ${count} ${count === 1 ? "item" : "itens"}`;
      countTexts.forEach((element) => {
        element.textContent = countText;
      });

      document.querySelectorAll("[data-add]").forEach((button) => {
        const badge = button.querySelector(".menu-item__qty");
        const quantity = cart.get(button.dataset.add) || 0;
        badge.hidden = quantity === 0;
        badge.textContent = String(quantity);
      });

      list.replaceChildren(...lines.map(createLine));
      select("-empty").hidden = !isEmpty;
      select("-hint").hidden = !lines.some((line) => line.isAddOn);
      footer.hidden = isEmpty;
      select("-total").textContent = toPrice(totalCents);
      if (!isEmpty) bindWhatsAppLink(sendLink, buildMessage(lines, totalCents));
      resetClearButton();
    }

    function setQuantity(id, quantity) {
      if (!catalogById.has(id)) return;
      if (quantity <= 0) cart.delete(id);
      else cart.set(id, Math.min(quantity, MAX_QUANTITY));
      writeStorage(cart);
      render();
    }

    const announce = (message) => {
      status.textContent = message;
    };

    document.addEventListener("click", (event) => {
      const addButton = event.target.closest("[data-add]");
      if (!addButton) return;

      const { add: id } = addButton.dataset;
      const item = catalogById.get(id);
      if (!item) return;

      setQuantity(id, (cart.get(id) || 0) + 1);
      announce(`${item.name}: ${cart.get(id)} no pedido.`);
    });

    list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;

      const { action, id } = button.dataset;
      const current = cart.get(id) || 0;
      const nextByAction = { increase: current + 1, decrease: current - 1, remove: 0 };
      setQuantity(id, nextByAction[action]);

      // A lista é recriada: devolve o foco ao mesmo controle ou a um vizinho.
      const sameControl = list.querySelector(`[data-action="${action}"][data-id="${id}"]:not(:disabled)`);
      const sameItem = list.querySelector(`[data-id="${id}"]:not(:disabled)`);
      (sameControl || sameItem || list.querySelector("button:not(:disabled)") || select("-close")).focus();
    });

    openers.forEach((button) => {
      button.addEventListener("click", () => {
        resetClearButton();
        dialog.showModal();
      });
    });
    if (headerButton) headerButton.hidden = false;

    // "Ver o cardápio" (pedido vazio): fecha a janela e segue a âncora.
    select("-browse").addEventListener("click", () => dialog.close());

    select("-close").addEventListener("click", () => dialog.close());

    // Clique fora do painel (no fundo escurecido) fecha.
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    // Se o pedido foi esvaziado, o botão flutuante some: o foco vai para o do topo.
    dialog.addEventListener("close", () => {
      if (cart.size === 0) headerButton?.focus({ preventScroll: true });
    });

    // Dois toques para limpar, evitando perder o pedido sem querer.
    clearButton.addEventListener("click", () => {
      if (!clearButton.dataset.confirming) {
        clearButton.dataset.confirming = "true";
        clearButton.textContent = "Toque de novo para limpar";
        return;
      }
      cart.clear();
      writeStorage(cart);
      render();
      announce("Pedido limpo.");
      select("-close").focus();
    });

    // Mantém abas diferentes com o mesmo pedido.
    window.addEventListener("storage", (event) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      cart = parseCart(readStorage(), catalogById);
      render();
    });

    render();
  };
})();
