import { afterEach, describe, it, expect, vi } from 'vitest';
import {
  addItem,
  setQty,
  incItem,
  decItem,
  removeItem,
  totalCount,
  cartLines,
  cartTotal,
  MAX_POR_ITEM,
  type Cart,
  type CatalogItem,
} from '../src/lib/cart-core';

// catalogo de teste (mesmo formato do catalogo embutido no carrinho client-side)
const products: CatalogItem[] = [
  { id: 'p1', nome: 'Brownie Trufado', preco: 14, foto: '/img/p1.webp', disponivel: true },
  { id: 'p2', nome: 'Cookie', preco: 12, foto: null, disponivel: true },
  { id: 'p6', nome: 'Bolo Esgotado', preco: 18, foto: '/img/p6.webp', disponivel: false },
];

describe('operacoes do carrinho', () => {
  it('adiciona e acumula quantidades', () => {
    let cart: Cart = {};
    cart = addItem(cart, 'p1');
    cart = addItem(cart, 'p1', 2);
    expect(cart).toEqual({ p1: 3 });
  });

  it('ignora adicao de quantidade <= 0', () => {
    expect(addItem({}, 'p1', 0)).toEqual({});
    expect(addItem({ p1: 2 }, 'p1', -5)).toEqual({ p1: 2 });
  });

  it('incrementa e decrementa, removendo ao zerar', () => {
    let cart: Cart = { p1: 1 };
    cart = incItem(cart, 'p1');
    expect(cart).toEqual({ p1: 2 });
    cart = decItem(cart, 'p1');
    cart = decItem(cart, 'p1');
    expect(cart).toEqual({});
  });

  it('setQty define quantidade exata e remove com <= 0', () => {
    expect(setQty({ p1: 1 }, 'p1', 5)).toEqual({ p1: 5 });
    expect(setQty({ p1: 5 }, 'p1', 0)).toEqual({});
  });

  it('removeItem apaga o item', () => {
    expect(removeItem({ p1: 2, p2: 1 }, 'p1')).toEqual({ p2: 1 });
  });

  it('totalCount soma todas as unidades', () => {
    expect(totalCount({ p1: 2, p2: 3 })).toBe(5);
    expect(totalCount({})).toBe(0);
  });

  it('nao muta o carrinho original (imutabilidade)', () => {
    const original: Cart = { p1: 1 };
    addItem(original, 'p1');
    incItem(original, 'p1');
    removeItem(original, 'p1');
    expect(original).toEqual({ p1: 1 });
  });
});

describe('linhas e total do carrinho', () => {
  it('monta linhas com dados do produto e total por linha', () => {
    const linhas = cartLines({ p1: 2 }, products);
    expect(linhas).toHaveLength(1);
    const [l] = linhas;
    const p1 = products.find((p) => p.id === 'p1')!;
    expect(l.nome).toBe(p1.nome);
    expect(l.qty).toBe(2);
    expect(l.lineTotal).toBe(p1.preco * 2);
  });

  it('ignora ids inexistentes no catalogo', () => {
    expect(cartLines({ zzz: 3 }, products)).toEqual([]);
  });

  it('ignora produtos indisponiveis (p6 esta esgotado)', () => {
    const p6 = products.find((p) => p.id === 'p6')!;
    expect(p6.disponivel).toBe(false);
    expect(cartLines({ p6: 1 }, products)).toEqual([]);
  });

  it('cartTotal soma apenas itens validos', () => {
    const p1 = products.find((p) => p.id === 'p1')!;
    const p2 = products.find((p) => p.id === 'p2')!;
    const total = cartTotal({ p1: 2, p2: 1, p6: 5, zzz: 9 }, products);
    expect(total).toBe(p1.preco * 2 + p2.preco * 1);
  });
});

describe('limite de unidades por item', () => {
  it('o limite combinado com a loja e 99', () => {
    expect(MAX_POR_ITEM).toBe(99);
  });
  it('somar, definir e incrementar param em 99', () => {
    expect(addItem({ p1: 98 }, 'p1', 5)).toEqual({ p1: 99 });
    expect(addItem({}, 'p1', 1e300)).toEqual({ p1: 99 });
    expect(setQty({}, 'p1', 100)).toEqual({ p1: 99 });
    expect(incItem({ p1: 99 }, 'p1')).toEqual({ p1: 99 });
  });
  it('99 passa inteiro e cada item tem o seu limite', () => {
    expect(addItem({ p1: 99 }, 'p3', 99)).toEqual({ p1: 99, p3: 99 });
  });
  it.each([NaN, -1, 0, 0.5])('quantidade %s nao cria item', (qty) => {
    expect(addItem({}, 'p1', qty)).toEqual({});
    expect(setQty({ p1: 2 }, 'p1', qty)).toEqual({});
  });
  it('quantidade quebrada e arredondada para baixo', () => {
    expect(setQty({}, 'p1', 2.9)).toEqual({ p1: 2 });
  });
});

describe('carrinho salvo adulterado (localStorage)', () => {
  afterEach(() => vi.unstubAllGlobals());
  const abrirCom = async (salvo: string) => {
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: () => salvo, setItem: () => {} });
    const { cartStore } = await import('../src/lib/cart-store');
    return cartStore.get();
  };
  it.each([
    ['meia unidade', '{"a":0.5}', {}],
    ['numero gigante', '{"a":1e300}', { a: 99 }],
    ['infinito', '{"a":1e999}', {}],
    ['negativo e texto', '{"a":-3,"b":"abc"}', {}],
    ['JSON quebrado', '{"a":', {}],
    ['valido', '{"a":3}', { a: 3 }],
  ])('%s', async (_n, salvo, esperado) => {
    expect(await abrirCom(salvo)).toEqual(esperado);
  });
});
