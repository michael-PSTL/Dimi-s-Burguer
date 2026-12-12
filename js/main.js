/* ==========================================================================
   Dimi's Burguer — comportamento da landing page
   ========================================================================== */

(() => {
  "use strict";

  /* ==========================================================================
     CONFIGURAÇÃO DO NEGÓCIO
     Preencha apenas com dados reais. Enquanto vazios, a página não inventa nada:
     os botões de pedido aparecem desabilitados e o cardápio fica oculto.
     Itens e preços ficam em js/cardapio.js.
     ========================================================================== */

  // Definido em js/config.js, que não é versionado (modelo em js/config.example.js).
  const WHATSAPP_NUMBER = window.DIMI_CONFIG?.whatsappNumber ?? "";

  const WHATSAPP_MESSAGE = "Olá, Dimi's Burguer! Gostaria de fazer um pedido.";

  /* ==========================================================================
     UTILITÁRIOS
     ========================================================================== */

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ==========================================================================
     WHATSAPP
     ========================================================================== */

  const isWhatsAppEnabled = /^\d{12,13}$/.test(WHATSAPP_NUMBER);

  // Aponta o link para o WhatsApp com a mensagem dada, ou o deixa inativo sem número válido.
  // O destino é sempre wa.me; a mensagem vai codificada como parâmetro de consulta.
  function bindWhatsAppLink(link, message) {
    if (!isWhatsAppEnabled) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      return;
    }

    const url = new URL(`https://wa.me/${WHATSAPP_NUMBER}`);
    url.searchParams.set("text", message);

    link.href = url.toString();
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.removeAttribute("aria-disabled");
  }

  function setupWhatsAppLinks() {
    $$("[data-whatsapp]").forEach((link) => {
      bindWhatsAppLink(link, WHATSAPP_MESSAGE);

      const label = $("[data-whatsapp-label]", link);
      if (label) label.textContent = isWhatsAppEnabled ? "Pedir no WhatsApp" : "WhatsApp em breve";
    });
  }

  /* ==========================================================================
     CARDÁPIO
     ========================================================================== */

  const priceFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

  const isNonEmptyString = (value) => typeof value === "string" && value.trim() !== "";

  const isValidMenuItem = (item) =>
    item &&
    isNonEmptyString(item.id) &&
    isNonEmptyString(item.name) &&
    (item.ingredients === undefined ||
      (Array.isArray(item.ingredients) && item.ingredients.every(isNonEmptyString))) &&
    Number.isFinite(item.price) &&
    item.price >= 0;

  const hasIngredients = (item) => Boolean(item.ingredients && item.ingredients.length > 0);

  function createIcon(symbolId) {
    const SVG_NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "btn__icon");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");

    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", `#${symbolId}`);
    svg.append(use);
    return svg;
  }

  function createIngredientList(ingredients) {
    const list = document.createElement("ul");
    list.className = "ingredient-list";
    list.setAttribute("aria-label", "Ingredientes");

    list.replaceChildren(...ingredients.map((ingredient) => {
      const chip = document.createElement("li");
      chip.className = "ingredient";
      chip.textContent = ingredient.trim();
      return chip;
    }));

    return list;
  }

  // Botão que leva o item ao carrinho (js/cart.js). Sem número válido não há como
  // finalizar o pedido, então o botão fica inativo.
  function createAddButton(item) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn--primary btn--sm menu-item__order";
    button.disabled = !isWhatsAppEnabled;

    const label = document.createElement("span");
    label.className = "menu-item__order-label";
    label.textContent = isWhatsAppEnabled ? "Adicionar" : "Em breve";

    // Completa o nome acessível: "Adicionar <item> ao carrinho", não só "Adicionar".
    const context = document.createElement("span");
    context.className = "visually-hidden";
    context.textContent = ` ${item.name.trim()} ao carrinho`;

    // Quantidade já no carrinho; preenchida por js/cart.js.
    const quantity = document.createElement("span");
    quantity.className = "menu-item__qty";
    quantity.hidden = true;

    if (isWhatsAppEnabled) button.dataset.add = item.id;
    button.append(createIcon("icon-plus"), label, context, quantity);
    return button;
  }

  // Burgers (com ingredientes): bloco com etiquetas e botão no rodapé.
  // Demais itens: linha compacta, com o botão na mesma linha.
  // Adicionais: preço como acréscimo ("+ R$ 2,00").
  function createMenuItem(item, { isAddOn }) {
    const itemName = item.name.trim();
    const isDetailed = hasIngredients(item);

    const li = document.createElement("li");
    li.className = isDetailed ? "menu-item menu-item--detailed" : "menu-item menu-item--row";

    const head = document.createElement("div");
    head.className = "menu-item__head";

    const title = document.createElement("h4");
    title.className = "menu-item__name";
    title.textContent = itemName;

    const priceEl = document.createElement("data");
    priceEl.className = "menu-item__price";
    priceEl.value = String(item.price);
    priceEl.textContent = `${isAddOn ? "+ " : ""}${priceFormatter.format(item.price)}`;

    head.append(title, priceEl);
    li.append(head);

    if (isDetailed) li.append(createIngredientList(item.ingredients));
    li.append(createAddButton(item));

    return li;
  }

  function createMenuGroup({ title, note, isAddOn, items }) {
    const isFeatured = items.some(hasIngredients);

    const group = document.createElement("section");
    group.className = isFeatured ? "menu-group" : "menu-group menu-group--compact";

    const heading = document.createElement("h3");
    heading.className = "menu-group__title";
    heading.textContent = title.trim();
    group.append(heading);

    if (isNonEmptyString(note)) {
      const noteEl = document.createElement("p");
      noteEl.className = "menu-group__note";
      noteEl.textContent = note.trim();
      group.append(noteEl);
    }

    const list = document.createElement("ul");
    list.className = isFeatured ? "menu__list" : "menu__list menu__list--rows";
    list.replaceChildren(...items.map((item) => createMenuItem(item, { isAddOn })));

    group.append(list);
    return { element: group, isFeatured };
  }

  function renderMenu() {
    const section = $("[data-menu]");
    const container = $("[data-menu-groups]");
    if (!section || !container) return [];

    const groups = (window.DIMI_MENU || [])
      .filter((group) => group && isNonEmptyString(group.title) && Array.isArray(group.items))
      .map((group) => ({
        title: group.title,
        note: group.note,
        isAddOn: group.isAddOn === true,
        items: group.items.filter(isValidMenuItem),
      }))
      .filter((group) => group.items.length > 0);
    if (groups.length === 0) return [];

    // Grupos em destaque (burgers) primeiro; os compactos ficam juntos, lado a lado no desktop.
    const rendered = groups.map(createMenuGroup);
    const featured = rendered.filter((group) => group.isFeatured).map((group) => group.element);
    const compact = rendered.filter((group) => !group.isFeatured).map((group) => group.element);

    const children = [...featured];
    if (compact.length > 0) {
      const extras = document.createElement("div");
      extras.className = "menu__extras";
      extras.replaceChildren(...compact);
      children.push(extras);
    }

    container.replaceChildren(...children);
    section.hidden = false;
    $$("[data-menu-only]").forEach((el) => {
      el.hidden = false;
    });

    // Itens exibidos, na ordem do cardápio: é o catálogo que o carrinho aceita.
    return groups.flatMap(({ isAddOn, items }) =>
      items.map(({ id, name, price }) => ({ id, name: name.trim(), price, isAddOn })));
  }

  /* ==========================================================================
     HEADER & MENU MOBILE
     ========================================================================== */

  function setupHeader() {
    const header = $("[data-header]");
    if (!header) return;

    // Sentinela no topo: evita listener de scroll só para trocar o fundo do header.
    const sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    document.body.prepend(sentinel);

    const observer = new IntersectionObserver(([entry]) => {
      header.classList.toggle("is-scrolled", !entry.isIntersecting);
    }, { rootMargin: "24px 0px 0px 0px" });
    observer.observe(sentinel);
  }

  function setupMobileNav() {
    const toggle = $("[data-nav-toggle]");
    const nav = $("[data-nav]");
    if (!toggle || !nav) return;

    const label = $(".visually-hidden", toggle);
    toggle.hidden = false;

    const setOpen = (open, { restoreFocus = false } = {}) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      if (label) label.textContent = open ? "Fechar menu" : "Abrir menu";
      if (!open && restoreFocus) toggle.focus();
    };

    // Abrir o pedido pelo header fecha o menu, para ele não ficar aberto atrás da janela.
    $(".header-cart")?.addEventListener("click", () => setOpen(false));

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a[href]")) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false, { restoreFocus: true });
      }
    });

    window.matchMedia("(min-width: 768px)").addEventListener("change", (event) => {
      if (event.matches) setOpen(false);
    });
  }

  /* ==========================================================================
     ANIMAÇÕES (GSAP + ScrollTrigger)
     Melhoria progressiva: sem GSAP ou com movimento reduzido, a página
     permanece completa e estática.
     ========================================================================== */

  function setupMotion() {
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Curva de assinatura "Premium" (ver --ease-out em tokens.css).
      const EASE = "power3.out";

      /* --- Entrada do hero ------------------------------------------------ */
      // A imagem do hero (LCP) não parte de opacidade 0: só um leve assentamento.
      gsap.timeline({ defaults: { ease: EASE } })
        .from("[data-hero-image]", { scale: 1.06, y: 16, duration: 1.1 }, 0)
        .from("[data-hero-item]", { y: 28, opacity: 0, duration: 0.7, stagger: 0.09 }, 0.1);
    });

    /* --- Camada por camada ------------------------------------------------ */
    // O pin só faz sentido quando a seção cabe na tela (medido de 320x568 a 1920x1080);
    // abaixo disso a versão estática, com as fotos lado a lado, é exibida.
    mm.add("(prefers-reduced-motion: no-preference) and (min-height: 640px)", () => {
      const pin = $("[data-layers]");
      const closed = $("[data-layers-closed]");
      const open = $("[data-layers-open]");
      const tags = $$("[data-layer-tag]");
      const glow = $(".layers__glow");
      if (!pin || !closed || !open) return undefined;

      // Ativa o layout empilhado (layout.css) antes de medir o pin.
      root.classList.add("has-layers-motion");

      gsap.set(open, { autoAlpha: 0, scale: 0.94, y: 24 });
      gsap.set(tags, { opacity: 0.4 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: "+=160%",
          pin: true,
          scrub: 0.6,
        },
      });

      tl
        // Antecipação: o burger fechado "respira" antes de abrir.
        .to(closed, { scale: 1.04, duration: 0.25 })
        .to(closed, { autoAlpha: 0, scale: 0.92, y: -16, duration: 0.6 })
        .to(open, { autoAlpha: 1, scale: 1, y: 0, duration: 0.7 }, "<0.1")
        .to(glow, { scale: 1.15, opacity: 0.9, duration: 0.7 }, "<")
        // Ingredientes acendem de cima para baixo, acompanhando as camadas.
        .to(tags, { opacity: 1, duration: 0.2, stagger: 0.12, ease: "none" }, "<0.25")
        .to({}, { duration: 0.4 }); // respiro final com o burger aberto

      // Ao sair da condição (ex.: usuário ativa movimento reduzido), volta ao layout estático.
      return () => root.classList.remove("has-layers-motion");
    });

    // Fontes alteram a altura dos blocos: recalcula as posições depois de carregadas.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }

  /* ==========================================================================
     INICIALIZAÇÃO
     ========================================================================== */

  function setYear() {
    const el = $("[data-year]");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  setupWhatsAppLinks();
  const catalog = renderMenu();
  if (isWhatsAppEnabled && catalog.length > 0 && window.setupDimiCart) {
    window.setupDimiCart({
      catalog,
      formatPrice: (value) => priceFormatter.format(value),
      bindWhatsAppLink,
    });
  }
  setupHeader();
  setupMobileNav();
  setYear();
  setupMotion();
})();
