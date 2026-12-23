// Guarda do .github/workflows/ci.yml. O workflow roda codigo de PRs, entao as
// protecoes dele (so leitura, actions fixas) nao podem sumir sem ninguem notar.
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { load } from 'js-yaml';

const PASTA = '.github/workflows';
const arquivos = existsSync(PASTA) ? readdirSync(PASTA).filter((f) => /\.ya?ml$/.test(f)) : [];
const workflows: any[] = arquivos.map((f) => load(readFileSync(`${PASTA}/${f}`, 'utf8')));
const ci: any = workflows[arquivos.indexOf('ci.yml')] ?? { jobs: {} };
const passosDe = (w: any): any[] => Object.values(w.jobs).flatMap((j: any) => j.steps ?? []);

describe('workflow de CI', () => {
  it('roda em PR para a main e em push na main', () => {
    expect(ci.on?.pull_request?.branches).toEqual(['main']);
    expect(ci.on?.push?.branches).toEqual(['main']);
  });

  it('roda todas as checagens do projeto', () => {
    const comandos = passosDe(ci).map((p) => p.run);
    for (const comando of [
      'npm ci',
      'npm test',
      'npx astro check',
      'npx eslint .',
      'npx prettier --check .',
      'npx knip',
      'npm run build',
    ])
      expect(comandos).toContain(comando);
  });

  it('nenhuma checagem pode falhar em silencio', () => {
    expect(passosDe(ci).length).toBeGreaterThan(0);
    for (const passo of [...Object.values<any>(ci.jobs), ...passosDe(ci)])
      expect(passo['continue-on-error']).toBeUndefined();
  });
});

describe('seguranca de todos os workflows', () => {
  it('permissao so de leitura, sem job que peca mais', () => {
    expect(workflows.length).toBeGreaterThan(0);
    for (const w of workflows) {
      expect(w.permissions).toEqual({ contents: 'read' });
      for (const job of Object.values<any>(w.jobs)) expect(job.permissions).toBeUndefined();
    }
  });

  it('ataque: action de terceiros trocada na origem nao entra (SHA completo, nao tag)', () => {
    const usos = workflows.flatMap(passosDe).filter((p) => p.uses);
    expect(usos.length).toBeGreaterThan(0);
    for (const { uses } of usos) expect(uses).toMatch(/^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/);
  });

  it('ataque: codigo de PR nao recebe segredo nem token guardado no disco', () => {
    expect(workflows.length).toBeGreaterThan(0);
    for (const w of workflows) {
      // pull_request_target e workflow_run rodam com os poderes do repositorio.
      expect(Object.keys(w.on)).not.toContain('pull_request_target');
      expect(Object.keys(w.on)).not.toContain('workflow_run');
      expect(JSON.stringify(w)).not.toMatch(/secrets\b/);
      for (const p of passosDe(w).filter((p) => p.uses?.startsWith('actions/checkout@')))
        expect(p.with?.['persist-credentials']).toBe(false);
    }
  });

  it('ataque: titulo ou branch de PR nao vira comando (sem ${{ }} em run)', () => {
    const comandos = workflows.flatMap(passosDe).filter((p) => p.run);
    expect(comandos.length).toBeGreaterThan(0);
    for (const { run } of comandos) expect(run).not.toContain('${{');
  });
});
