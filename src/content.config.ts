// Content Collections do Astro.
//
// A collection "produtos" e a fonte da verdade dos produtos do cardapio,
// editavel pelo dono da loja via Sveltia CMS (ver pasta /admin). Cada produto e um
// arquivo plano src/content/produtos/<slug>.md. As fotos NAO ficam aqui: sao
// URLs de /public (ex.: /uploads/foo.webp), ver produto-schema.ts para o porque.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { produtoBaseSchema } from './content/produto-schema';
import { cupomBaseSchema } from './content/cupom-schema';
import { entregaConfigBaseSchema } from './content/configuracoes-schema';
import { fornadaConfigBaseSchema } from './content/fornada-schema';
import { categoriaBaseSchema } from './content/categoria-schema';
import { sobrePaginaSchema, contatoPaginaSchema } from './content/paginas-schema';
import { rodapeConfigSchema } from './content/rodape-schema';

const produtos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/produtos' }),
  // schema simples e testavel (foto e uma string/URL, nao o image() do Astro)
  schema: produtoBaseSchema,
});

// Cupons de desconto, editaveis pelo dono da loja no CMS.
const cupons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cupons' }),
  schema: cupomBaseSchema,
});

// Categorias dos doces. Existe para o dono da loja poder ADICIONAR novas categorias
// pelo CMS (o campo "categoria" do produto e um relation para esta collection).
// O site em si deriva as categorias dos proprios produtos, entao esta collection
// e usada pelo painel; mantemos definida aqui para o Astro validar os arquivos.
// O campo opcional "cor" pinta cards, chips e detalhe (ver categoria-schema.ts).
const categorias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/categorias' }),
  schema: categoriaBaseSchema,
});

// Configuracoes operacionais editaveis pelo dono da loja no CMS (collection do tipo
// "files" no painel: cada entrada e um arquivo singular, nao uma lista). Hoje
// so o arquivo "entrega.json" e lido de verdade — o pattern do loader NAO
// inclui "whatsapp.json" (existe no repo mas fica FORA desta collection de
// proposito; ver nota em src/lib/whatsapp.ts e docs/CUPONS-E-PEDIDOS.md).
const configuracoes = defineCollection({
  loader: glob({ pattern: 'entrega.json', base: './src/content/configuracoes' }),
  schema: entregaConfigBaseSchema,
});

// Banner "Proxima fornada" (mesma pasta de configuracoes, arquivo singular
// proprio). Collection separada da "configuracoes" acima porque cada
// collection do Astro so aceita UM schema — mais simples do que unir os dois
// formatos num schema so. No painel do CMS, porem, os dois arquivos aparecem
// juntos, dentro da mesma secao "Configuracoes" (ver config.yml).
const fornada = defineCollection({
  loader: glob({ pattern: 'fornada.json', base: './src/content/configuracoes' }),
  schema: fornadaConfigBaseSchema,
});

// Conteudo editavel das paginas "Sobre" e "Contato" (arquivos singulares na
// mesma pasta; no CMS aparecem em Configuracoes -> Pagina Sobre / Pagina
// Contato). Mesma razao do "fornada": uma collection por formato de arquivo.
const sobre = defineCollection({
  loader: glob({ pattern: 'sobre.json', base: './src/content/configuracoes' }),
  schema: sobrePaginaSchema,
});
const contato = defineCollection({
  loader: glob({ pattern: 'contato.json', base: './src/content/configuracoes' }),
  schema: contatoPaginaSchema,
});

// Rodape: horario de pedidos e redes sociais (Configuracoes -> Rodape).
const rodape = defineCollection({
  loader: glob({ pattern: 'rodape.json', base: './src/content/configuracoes' }),
  schema: rodapeConfigSchema,
});

export const collections = { produtos, cupons, categorias, configuracoes, fornada, sobre, contato, rodape };
