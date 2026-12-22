// Leitura (build time) do conteudo das paginas "Sobre" e "Contato", editado
// no CMS. Sem arquivo (ou com campos vazios), devolve um objeto vazio e as
// paginas escondem as partes correspondentes. O retorno e Partial porque, sem
// arquivo, nenhum campo existe (no Zod 4, os opcionais com transform contam
// como chaves presentes no tipo do schema).
import { getCollection } from 'astro:content';
import type { SobrePagina, ContatoPagina } from '../content/paginas-schema';

export async function getSobrePagina(): Promise<Partial<SobrePagina>> {
  const entries = await getCollection('sobre');
  return entries.find((e) => e.id === 'sobre')?.data ?? {};
}

export async function getContatoPagina(): Promise<Partial<ContatoPagina>> {
  const entries = await getCollection('contato');
  return entries.find((e) => e.id === 'contato')?.data ?? {};
}
