// Guarda do .github/dependabot.yml. Um erro nele nao quebra o site: so faz as
// atualizacoes pararem em silencio. Por isso vale um teste.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { load } from 'js-yaml';

const ARQUIVO = '.github/dependabot.yml';
const config: any = existsSync(ARQUIVO) ? load(readFileSync(ARQUIVO, 'utf8')) : { updates: [] };
const de = (ecossistema: string) => config.updates.find((u: any) => u['package-ecosystem'] === ecossistema);

describe('dependabot.yml', () => {
  it('cobre npm e GitHub Actions, toda semana, na raiz do projeto', () => {
    expect(config.version).toBe(2);
    for (const ecossistema of ['npm', 'github-actions']) {
      expect(de(ecossistema)?.directory, ecossistema).toBe('/');
      expect(de(ecossistema)?.schedule?.interval, ecossistema).toBe('weekly');
    }
  });

  it('npm: agrupa as pequenas e as de seguranca; versao grande vem sozinha', () => {
    const grupos: any[] = Object.values(de('npm')?.groups ?? {});
    const versoes = grupos.filter((g) => (g['applies-to'] ?? 'version-updates') === 'version-updates');
    expect(versoes).toHaveLength(1);
    expect(versoes[0].patterns).toEqual(['*']);
    // Sem "major" aqui: Astro 7 -> 8 no meio de dez atualizacoes esconderia a causa de uma quebra.
    expect([...versoes[0]['update-types']].sort()).toEqual(['minor', 'patch']);
    expect(grupos.some((g) => g['applies-to'] === 'security-updates' && g.patterns.includes('*'))).toBe(true);
  });

  it('@types/node acompanha o Node do projeto: major ignorada e igual a do CI', () => {
    const regra = (de('npm')?.ignore ?? []).find((i: any) => i['dependency-name'] === '@types/node');
    // So a major: as pequenas do @types/node continuam chegando.
    expect(regra?.['update-types']).toEqual(['version-update:semver-major']);

    const ci: any = load(readFileSync('.github/workflows/ci.yml', 'utf8'));
    const nodeDoCi = Object.values<any>(ci.jobs)
      .flatMap((j) => j.steps)
      .find((p) => p.uses?.startsWith('actions/setup-node@')).with['node-version'];
    const tipos = JSON.parse(readFileSync('package.json', 'utf8')).devDependencies['@types/node'];
    expect(tipos.match(/\d+/)[0]).toBe(String(nodeDoCi).split('.')[0]);
  });

  it('GitHub Actions: tudo num PR so', () => {
    const grupos: any[] = Object.values(de('github-actions')?.groups ?? {});
    expect(grupos.some((g) => g.patterns.includes('*'))).toBe(true);
  });
});
