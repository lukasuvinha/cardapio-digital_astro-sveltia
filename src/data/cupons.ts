// Leitura dos cupons da Content Collection (tempo de build).
import { getCollection } from 'astro:content';
import { cuponsPublicaveis, type Coupon } from '../lib/coupon';

/**
 * Le os cupons do CMS que ainda podem valer. A lista vai para o HTML, que
 * qualquer visitante le: os codigos sao PUBLICOS. Vencidos e invalidos saem no
 * build (ver cuponsPublicaveis).
 */
export async function getCupons(): Promise<Coupon[]> {
  const entries = await getCollection('cupons');
  const todos = entries.map((e) => ({
    codigo: e.data.codigo,
    tipo: e.data.tipo,
    valor: e.data.valor,
    validade: e.data.validade,
    hora: e.data.hora, // opcional: hora exata de expiracao (HH:mm) ou undefined
  }));
  return cuponsPublicaveis(todos);
}
