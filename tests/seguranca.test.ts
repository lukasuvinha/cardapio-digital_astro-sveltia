// Ataques que o site ja barra. Cada teste faz o papel do atacante e falha se a
// defesa sumir. Os ataques que AINDA funcionam ficam fora do repositorio ate a
// correcao ser aprovada.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import ProductCard from '../src/components/ProductCard.astro';
import ProductDetail from '../src/components/ProductDetail.astro';
import { cartLines, cartTotal, type Cart, type CatalogItem } from '../src/lib/cart-core';
import { applyCoupon, type Coupon } from '../src/lib/coupon';
import { buildWhatsappUrl } from '../src/lib/whatsapp';
import { produtosVisiveis, type Product } from '../src/data/menu-helpers';
import { linkValido, redesVisiveis } from '../src/content/rodape-schema';

const XSS = '"><img src=x onerror=alert(1)></script><script>alert(2)</script>';
const produto: Product = {
  id: 'p1',
  nome: XSS,
  descricao: XSS,
  preco: 10,
  categoria: XSS,
  disponivel: true,
  foto: '/uploads/a.png" onload="alert(1).png',
};
const catalogo: CatalogItem[] = [
  { id: 'a', nome: 'A', preco: 10, foto: null, disponivel: true },
  { id: 'esgotado', nome: 'E', preco: 10, foto: null, disponivel: false },
];

describe('XSS pelo conteudo do painel', () => {
  it.each([
    ['card', ProductCard, { product: produto }],
    ['detalhe', ProductDetail, { product: produto, headingLevel: 2, headingId: 't' }],
  ])('%s: HTML no nome, descricao, categoria e foto sai como texto', async (_n, componente, props) => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(componente, { props });
    expect(html).toContain('&lt;img src=x');
    // Dentro de um atributo entre aspas, "<" e so texto: o perigo seria a aspa
    // fechar o atributo. Tirando os valores entre aspas e olhando so as tags,
    // sobra a estrutura real do HTML, onde nada do atacante pode aparecer.
    const tags = html.replace(/"[^"]*"/g, '""').match(/<[^>]*>/g) ?? [];
    expect(tags.length).toBeGreaterThan(5);
    expect(tags.filter((t) => /src=x|<script|onload|alert/i.test(t))).toEqual([]);
  });

  it('todo JSON embutido no carrinho escapa "<" (nao da para fechar o <script>)', () => {
    const src = readFileSync(join(process.cwd(), 'src/components/CartDrawer.astro'), 'utf8');
    const ativos = [...src.matchAll(/^<script type="application\/json"[^>]*set:html=\{(\w+)\}/gm)]
      .map((m) => m[1])
      .filter((nome) => nome !== 'waConfigJson'); // bloco comentado
    expect(ativos.length).toBeGreaterThanOrEqual(3);
    for (const nome of ativos) {
      expect(src).toMatch(
        new RegExp(`const ${nome} = JSON\\.stringify\\(\\w+\\)\\.replace\\(/</g, '\\\\\\\\u003c'\\)`),
      );
    }
  });
});

describe('links do painel', () => {
  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,<script>1</script>',
    '//evil',
    'https://',
    ' ',
  ])('recusa %s', (url) => {
    expect(linkValido(url)).toBe(false);
    expect(redesVisiveis({ redes: [{ rede: 'instagram', url, ativo: true }] })).toEqual([]);
  });
});

describe('carrinho adulterado no navegador', () => {
  it('id desconhecido, esgotado e __proto__ nao viram pedido', () => {
    const cart = JSON.parse('{"__proto__": 5, "constructor": 3, "nao-existe": 2, "esgotado": 4}') as Cart;
    expect(cartLines(cart, catalogo)).toEqual([]);
    expect(cartTotal(cart, catalogo)).toBe(0);
  });

  it('o preco vem do catalogo, nunca do que esta salvo no carrinho', () => {
    const cart = { a: 2, preco: 0.01 } as Cart;
    expect(cartTotal(cart, catalogo)).toBe(20);
  });
});

describe('cupom', () => {
  const cupom = (extra: Partial<Coupon>): Coupon => ({
    codigo: 'X',
    tipo: 'percentual',
    valor: 10,
    validade: '2099-12-31',
    ...extra,
  });
  it.each([
    ['percentual acima de 100', cupom({ valor: 500 })],
    ['valor fixo maior que o pedido', cupom({ tipo: 'valor_fixo', valor: 9999 })],
  ])('%s nunca deixa o total negativo', (_n, c) => {
    const r = applyCoupon([c], 'x', 20);
    expect(r.ok && r.total).toBe(0);
  });
  it('valor negativo nao aumenta nem reduz o total', () => {
    const r = applyCoupon([cupom({ valor: -50 })], 'x', 20);
    expect(r.ok && r.total).toBe(20);
  });
});

describe('mensagem e vitrine', () => {
  it('texto do cliente nao cria parametro nem troca o numero no link do WhatsApp', () => {
    const u = new URL(buildWhatsappUrl('5511999999999', 'oi&phone=666#x?text=y'));
    expect(u.host + u.pathname).toBe('wa.me/5511999999999');
    expect([...u.searchParams.keys()]).toEqual(['text']);
    expect(u.searchParams.get('text')).toBe('oi&phone=666#x?text=y');
  });

  it('produto escondido nao chega a nenhuma pagina', () => {
    expect(produtosVisiveis([{ ...produto, escondido: true }])).toEqual([]);
  });
});
