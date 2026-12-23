// O painel /admin roda codigo de terceiro com acesso ao GitHub da loja. Estes
// testes impedem que o <script> volte a carregar "a versao mais recente" ou
// perca a conferencia de integridade (SRI). Como atualizar: docs/BUGS-E-CORRECOES.md, item 9.
import { describe, it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Admin from '../src/pages/admin/index.astro';

const html = await (await AstroContainer.create()).renderToString(Admin);
const externos = [...html.matchAll(/<script\b[^>]*\bsrc="https?:[^>]*>/g)].map((m) => m[0]);

describe('painel /admin: script do Sveltia', () => {
  it('carrega um unico script externo', () => {
    expect(externos).toHaveLength(1);
  });

  it('com versao exata (nem sem versao, nem latest, nem faixa como ^5 ou 5)', () => {
    expect(externos[0]).toMatch(/src="https:\/\/unpkg\.com\/@sveltia\/cms@\d+\.\d+\.\d+\/dist\/sveltia-cms\.js"/);
  });

  it('com integridade completa e crossorigin (sem ele o navegador recusa o script)', () => {
    // sha384 = 48 bytes = 64 caracteres em base64
    expect(externos[0]).toMatch(/integrity="sha384-[A-Za-z0-9+/]{64}"/);
    expect(externos[0]).toContain('crossorigin="anonymous"');
  });
});
