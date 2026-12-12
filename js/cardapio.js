/* ==========================================================================
   Dimi's Burguer — cardápio e preços (fonte única)

   É o único arquivo a editar quando um item ou preço mudar.
   Transcrito de "cardapio dimi's burguer.jpeg".
   Formato: { title, note?, isAddOn?, items: [{ id, name, price, ingredients? }] }
   - id: identificador único e estável; é o que o carrinho guarda no navegador.
   - price: em reais (número).
   - isAddOn: true mostra o preço como acréscimo ("+ R$ 2,00").
   Grupos com ingredientes viram blocos em destaque; os demais, linhas compactas.
   ========================================================================== */

(() => {
  "use strict";

  // Impede alterar preços em memória por engano ou por um comando simples no console.
  // Não é proteção real: em um site sem servidor, o pedido deve ser conferido no atendimento.
  const deepFreeze = (value) => {
    if (value && typeof value === "object") Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  };

  window.DIMI_MENU = deepFreeze([
    {
      title: "Burgers",
      items: [
        { id: "dimineutron", name: "Diminêutron", price: 8.5, ingredients: ["Blend 80g", "Pão de leite selado na chapa", "Queijo mussarela", "Molho caseiro"] },
        { id: "bob-burguer", name: "Bob Burguer", price: 10, ingredients: ["Blend 80g", "Pão de leite selado na chapa", "Queijo mussarela", "Ovo frito", "Molho caseiro"] },
        { id: "double-trouble", name: "Double Trouble", price: 12, ingredients: ["2 blends 80g", "Pão de leite selado na chapa", "Queijo mussarela", "Molho caseiro"] },
        { id: "dimi-s-vintage", name: "Dimi's Vintage", price: 13, ingredients: ["Blend 80g", "Pão de leite selado na chapa", "Queijo mussarela", "Ovo", "Cebola caramelizada", "Molho caseiro"] },
        { id: "agroburguer", name: "Agroburguer", price: 13.5, ingredients: ["Blend 80g", "Pão de leite selado na chapa", "Queijo mussarela", "Alface", "Tomate", "Cebola", "Molho caseiro"] },
        { id: "midas-burguer", name: "Midas Burguer", price: 15, ingredients: ["Blend 80g", "Pão de leite selado na chapa", "Queijo mussarela", "Calabresa", "Bacon", "Molho caseiro"] },
        { id: "x-tudo", name: "X-Tudo", price: 18, ingredients: ["Blend 80g", "Pão de leite selado na chapa", "Queijo mussarela", "Alface", "Tomate", "Cebola caramelizada", "Ovo", "Bacon", "Calabresa", "Molho caseiro"] },
      ],
    },
    {
      title: "Adicionais",
      note: "Vão junto com o burger: é só pedir na mesma mensagem.",
      isAddOn: true,
      items: [
        { id: "adicional-ovo-frito", name: "Ovo frito", price: 2 },
        { id: "adicional-carne-80g", name: "Carne 80g", price: 4 },
        { id: "adicional-queijo-mussarela", name: "Queijo mussarela", price: 1 },
        { id: "adicional-cebola-caramelizada", name: "Cebola caramelizada", price: 1.5 },
        { id: "adicional-calabresa", name: "Calabresa", price: 1.5 },
        { id: "adicional-bacon", name: "Bacon", price: 1.5 },
        { id: "adicional-maionese-caseira", name: "Maionese caseira", price: 1 },
      ],
    },
    {
      title: "Acompanhamentos",
      items: [
        { id: "batata-frita", name: "Batata frita", price: 10 },
      ],
    },
    {
      title: "Bebidas",
      items: [
        { id: "coca-cola-pet-250ml", name: "Coca-Cola Pet 250ml", price: 3.5 },
        { id: "indaia-cola-pet-250ml", name: "Indaiá Cola Pet 250ml", price: 2.5 },
        { id: "indaia-uva-pet-250ml", name: "Indaiá Uva Pet 250ml", price: 2.5 },
      ],
    },
  ]);
})();
