// Cabecalhos de seguranca do Cloudflare (public/_headers). O efeito real foi
// conferido com o `wrangler dev`; aqui fica a guarda contra regressao.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';

/** Le o formato do _headers: caminho sem recuo, cabecalhos recuados abaixo. */
function lerRegras(): Record<string, Record<string, string>> {
  const regras: Record<string, Record<string, string>> = {};
  if (!existsSync('public/_headers')) return regras;
  let atual = '';
  for (const linha of readFileSync('public/_headers', 'utf8').split('\n')) {
    if (!linha.trim() || linha.trim().startsWith('#')) continue;
    if (/^\S/.test(linha)) regras[(atual = linha.trim())] = {};
    else {
      const [nome, ...valor] = linha.split(':');
      regras[atual][nome.trim().toLowerCase()] = valor.join(':').trim();
    }
  }
  return regras;
}
const regras = lerRegras();

describe('_headers', () => {
  it('todo o site: nosniff e Referrer-Policy', () => {
    expect(regras['/*']?.['x-content-type-options']).toBe('nosniff');
    expect(regras['/*']?.['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  it('ataque de clickjacking: o painel nao abre dentro de outro site', () => {
    expect(regras['/admin/*']?.['content-security-policy']).toBe("frame-ancestors 'none'");
    expect(regras['/admin/*']?.['x-frame-options']).toBe('DENY');
  });

  it('o cardapio continua podendo ser embutido: so /admin bloqueia iframe', () => {
    const bloqueiam = Object.entries(regras)
      .filter(([, h]) => /frame-ancestors/i.test(h['content-security-policy'] ?? '') || h['x-frame-options'])
      .map(([caminho]) => caminho);
    expect(bloqueiam).toEqual(['/admin/*']);
  });

  it('ataque com SVG: arquivo enviado em /uploads nao executa script', () => {
    const csp = regras['/uploads/*']?.['content-security-policy'] ?? '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain('sandbox');
    expect(csp).not.toMatch(/allow-scripts|script-src/);
  });
});
