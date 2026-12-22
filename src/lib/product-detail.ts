// Comportamento do detalhe do produto (stepper de quantidade e botao
// "Adicionar · R$ X"), o mesmo na pagina /produto/:id e na sheet/dialog do
// cardapio. So roda no navegador.
import { cartStore } from './cart-store';
import { MAX_POR_ITEM } from './cart-core';
import { formatPrice } from './format';
import { showSnackbar } from './snackbar';

/** Abre o carrinho (o CartDrawer escuta este evento). */
function abrirCarrinho(): void {
  document.dispatchEvent(new CustomEvent('cd:open-cart'));
}

/**
 * Poe no carrinho e avisa no snackbar: "X adicionado · Ver". Se bater no
 * limite por item, avisa o limite em vez de dizer que adicionou tudo.
 */
export function adicionarEAvisar(id: string, nome: string, qty = 1): void {
  const antes = cartStore.get()[id] ?? 0;
  cartStore.add(id, qty);
  const entrou = (cartStore.get()[id] ?? 0) - antes;
  const texto = entrou === qty ? `${nome} adicionado` : `Limite de ${MAX_POR_ITEM} unidades por item`;
  showSnackbar(texto, { label: 'Ver', onClick: abrirCarrinho });
}

/**
 * Liga o stepper e o botao de adicionar dentro de `root`. `aoAdicionar` roda
 * depois de colocar o item no carrinho (ex.: fechar a sheet).
 */
export function ligarDetalhe(root: ParentNode, aoAdicionar?: () => void): void {
  const qtyWrap = root.querySelector<HTMLElement>('[data-qty]');
  const addBtn = root.querySelector<HTMLElement>('[data-add-detail]');
  if (!qtyWrap || !addBtn) return;

  const valueEl = qtyWrap.querySelector<HTMLElement>('[data-qty-value]')!;
  const lineTotalEl = addBtn.querySelector<HTMLElement>('[data-line-total]')!;
  const decBtn = qtyWrap.querySelector<HTMLElement>('[data-qty-dec]')!;
  const incBtn = qtyWrap.querySelector<HTMLElement>('[data-qty-inc]')!;
  const id = addBtn.dataset.addDetail!;
  const nome = addBtn.dataset.nome ?? '';
  const preco = Number(addBtn.dataset.preco);
  let qty = 1;

  function refresh() {
    valueEl.textContent = String(qty);
    lineTotalEl.textContent = formatPrice(preco * qty);
    decBtn.setAttribute('aria-disabled', String(qty <= 1));
    incBtn.setAttribute('aria-disabled', String(qty >= MAX_POR_ITEM));
  }

  decBtn.addEventListener('click', () => {
    if (decBtn.getAttribute('aria-disabled') === 'true') return;
    qty = Math.max(1, qty - 1);
    refresh();
  });
  incBtn.addEventListener('click', () => {
    qty = Math.min(MAX_POR_ITEM, qty + 1);
    refresh();
  });

  addBtn.addEventListener('click', () => {
    adicionarEAvisar(id, nome, qty);
    aoAdicionar?.();
    qty = 1;
    refresh();
  });

  refresh();
}
