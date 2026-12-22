// Testes das paginas institucionais (Sobre, Contato), do rodape e do credito
// do desenvolvedor (que substituiu a pagina /desenvolvedor). Usam a Container
// API do Astro (render em memoria). No Vitest as content collections chegam
// vazias, entao as paginas renderizam SEM o conteudo do CMS — o que tambem
// testa a regra "campo vazio nao aparece". O conteudo de exemplo e validado
// lendo os JSON direto.
import { describe, it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Footer from '../src/components/Footer.astro';
import ContactButton from '../src/components/ContactButton.astro';
import Sobre from '../src/pages/sobre.astro';
import Contato from '../src/pages/contato.astro';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { WHATSAPP_NUMBER, DEV_NAME, DEV_URL, DEV_CREDIT_ENABLED, SITE_NAME } from '../src/config/site';
import { sobrePaginaSchema, contatoPaginaSchema, paragrafos, itensComoEncomendar } from '../src/content/paginas-schema';

const json = (p: string) => JSON.parse(readFileSync(join(process.cwd(), p), 'utf8'));

describe('Footer — links institucionais', () => {
  it('tem links para /sobre e /contato', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Footer, {});
    expect(html).toMatch(/<a[^>]*href="\/sobre"[^>]*>Sobre<\/a>/);
    expect(html).toMatch(/<a[^>]*href="\/contato"[^>]*>Contato<\/a>/);
  });
});

describe('ContactButton', () => {
  it('renderiza o href, o rotulo e abre em nova aba quando external', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(ContactButton, {
      props: { href: 'https://exemplo.com', label: 'Exemplo', icon: 'github', external: true },
    });
    expect(html).toContain('href="https://exemplo.com"');
    expect(html).toContain('Exemplo');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('sem external, nao abre em nova aba', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(ContactButton, {
      props: { href: '/contato', label: 'Contato', icon: 'whatsapp' },
    });
    expect(html).not.toContain('target="_blank"');
  });
});

describe('Footer — contato, horario e credito', () => {
  it('o rodape nao tem mais o atalho do WhatsApp (a pagina Contato tem o botao dedicado)', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Footer, {});
    expect(html).not.toContain('wa.me/');
    // o <a> antigo ficou so como comentario no codigo, com nota de reativacao
    const src = readFileSync(join(process.cwd(), 'src/components/Footer.astro'), 'utf8');
    expect(src).toContain('DESATIVADO: icone do WhatsApp no rodape');
  });

  it('sem configuracao do rodape (CMS vazio), nao mostra horario nem lista de redes vazia', async () => {
    // no Vitest as collections chegam vazias: e o caso "nada cadastrado"
    const container = await AstroContainer.create();
    const html = await container.renderToString(Footer, {});
    expect(html).not.toContain('cd-footer__hours');
    expect(html).not.toContain('cd-footer__social');
  });

  it('credito "Site feito por {DEV_NAME}" com link para DEV_URL, nofollow e nova aba', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Footer, {});
    if (!DEV_CREDIT_ENABLED) {
      expect(html).not.toContain('Site feito por');
      return;
    }
    expect(html).toMatch(
      new RegExp(
        `<a[^>]*href="${DEV_URL}"[^>]*target="_blank"[^>]*rel="nofollow noopener"[^>]*>\\s*Site feito por ${DEV_NAME}\\s*</a>`,
      ),
    );
  });

  it('linha de base: "© {ano} {SITE_NAME}" e o credito, separados da faixa principal', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Footer, {});
    const base = html.slice(html.indexOf('cd-footer__base'));
    expect(base).toContain(`© ${new Date().getFullYear()} ${SITE_NAME}`);
    if (DEV_CREDIT_ENABLED) expect(base).toContain(`Site feito por ${DEV_NAME}`);
    // a faixa principal (marca, links, icones) vem antes da linha de base
    const principal = html.slice(html.indexOf('cd-footer__main'), html.indexOf('cd-footer__base'));
    for (const trecho of ['cd-footer__name', 'href="/sobre"', 'href="/contato"']) expect(principal).toContain(trecho);
  });

  it('layout: grade de 3 colunas no desktop, nada centralizado, linha fina e area segura (tokens)', () => {
    const css = readFileSync(join(process.cwd(), 'src/components/Footer.astro'), 'utf8');
    expect(css).not.toMatch(/text-align:\s*center/);
    expect(css).toMatch(/\.cd-footer__inner\s*{[^}]*max-width:\s*var\(--maxw\)/);
    expect(css).toMatch(/'brand links social'/);
    expect(css).toMatch(/\.cd-footer__base\s*{[^}]*border-top:\s*1px solid var\(--ol-v\)/);
    expect(css).toMatch(/\.cd-footer__copy\s*{[^}]*min-height:\s*var\(--touch\)/);
    expect(css).toMatch(/padding-bottom:\s*env\(safe-area-inset-bottom\)/);
    // links e icones com area de toque de 44px
    expect(css).toMatch(/\.cd-footer__links a\s*{[^}]*min-height:\s*var\(--touch\)/);
    expect(css).toMatch(/\.cd-footer__icon\s*{[^}]*width:\s*var\(--touch\);[^}]*height:\s*var\(--touch\)/);
  });

  it('o CartRail continua logo antes do <footer>', () => {
    const src = readFileSync(join(process.cwd(), 'src/components/Footer.astro'), 'utf8');
    expect(src.indexOf('<CartRail />')).toBeGreaterThan(-1);
    expect(src.indexOf('<CartRail />')).toBeLessThan(src.indexOf('<footer'));
  });

  it('o credito usa texto pequeno e cor de baixo contraste (tokens)', () => {
    const css = readFileSync(join(process.cwd(), 'src/components/Footer.astro'), 'utf8');
    expect(css).toMatch(/\.cd-footer__credit\s*{[^}]*font-size:\s*var\(--fs-label\)/);
    expect(css).toMatch(/\.cd-footer__credit a\s*{[^}]*color:\s*var\(--on-sf-v\)/);
  });
});

describe('Pagina /desenvolvedor desativada', () => {
  it('o arquivo foi renomeado com "_" (o Astro nao gera a rota) e o codigo continua no repo', () => {
    expect(existsSync(join(process.cwd(), 'src/pages/desenvolvedor.astro'))).toBe(false);
    const src = readFileSync(join(process.cwd(), 'src/pages/_desenvolvedor.astro'), 'utf8');
    expect(src).toContain('PAGINA DESATIVADA');
    expect(src).toContain('COMO REATIVAR');
  });

  it('Contato nao tem mais link ativo para /desenvolvedor', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Contato, {});
    expect(html).not.toContain('href="/desenvolvedor"');
  });
});

describe('Página Sobre', () => {
  it('renderiza o titulo e o botao fixo "Ver Cardápio"; sem conteudo do CMS, nao mostra cartao vazio', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Sobre, {});
    expect(html).toContain(`Sobre a ${SITE_NAME}`);
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Ver Cardápio<\/a>/);
    expect(html).not.toContain('cd-sobre__card');
  });

  it('o sobre.json de exemplo tem foto e texto pessoal (sem texto de botao)', () => {
    const sobre = sobrePaginaSchema.parse(json('src/content/configuracoes/sobre.json'));
    expect(sobre.foto).toBeTruthy();
    expect(existsSync(join(process.cwd(), 'public', sobre.foto!))).toBe(true);
    expect(paragrafos(sobre.texto).length).toBeGreaterThanOrEqual(2);
    expect(sobre.chamada).toBeUndefined();
  });

  it('paragrafos: separa por linha em branco e ignora vazios', () => {
    expect(paragrafos('Um\nainda um\n\nDois\n\n\n')).toEqual(['Um ainda um', 'Dois']);
    expect(paragrafos(undefined)).toEqual([]);
  });

  it('o botao e sempre "Ver Cardápio", mesmo que um arquivo antigo ainda tenha o campo "chamada"', () => {
    const src = readFileSync(join(process.cwd(), 'src/pages/sobre.astro'), 'utf8');
    expect(src).toContain("const chamada = 'Ver Cardápio';");
    expect(src).not.toMatch(/^const chamada = sobre\.chamada/m);
  });

  it('campos vazios do CMS viram undefined (somem da pagina)', () => {
    expect(sobrePaginaSchema.parse({ foto: '', texto: '  ', chamada: '' })).toEqual({
      foto: undefined,
      texto: undefined,
      chamada: undefined,
    });
  });
});

describe('Página Contato', () => {
  it('botão principal do WhatsApp (cor --ok) usa o número configurado', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Contato, {});
    expect(html).toMatch(
      new RegExp(`<a[^>]*class="cd-btn cd-btn--ok[^"]*"[^>]*href="https://wa.me/${WHATSAPP_NUMBER}"`),
    );
    expect(html).toContain('WhatsApp');
  });

  it('os botoes de redes vem do CMS (Configuracoes -> Rodape): sem cadastro, nenhum botao de rede', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Contato, {});
    expect(html).not.toContain('cd-linkbtn');
  });

  it('sem conteudo do CMS, a secao "Como encomendar" nao aparece', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Contato, {});
    expect(html).not.toContain('Como encomendar');
  });

  it('o contato.json de exemplo preenche os quatro itens de "Como encomendar", na ordem', () => {
    const itens = itensComoEncomendar(contatoPaginaSchema.parse(json('src/content/configuracoes/contato.json')));
    expect(itens.map((i) => i.titulo)).toEqual([
      'Antecedência',
      'Região de entrega',
      'Retirada',
      'Formas de pagamento',
    ]);
  });

  it('itens vazios somem individualmente', () => {
    const itens = itensComoEncomendar(
      contatoPaginaSchema.parse({ antecedencia: '2 dias', regiao_entrega: '', pagamento: 'Pix' }),
    );
    expect(itens.map((i) => i.chave)).toEqual(['antecedencia', 'pagamento']);
    expect(itensComoEncomendar(undefined)).toEqual([]);
  });
});
