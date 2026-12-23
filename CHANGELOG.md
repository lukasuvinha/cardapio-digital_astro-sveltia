# Changelog

Novidades do template de cardápio digital (Astro + Sveltia CMS + Cloudflare Workers).

## [Não lançado] — 2026-11-19

### Novo

- **Modo demonstração** (variável de build `PUBLIC_DEMO_MODE=true`, só no
  projeto da demo; sem ela nada muda):
  - **Faixa discreta no topo do cardápio:** "Loja de demonstração · os pedidos
    não são enviados".
  - **Envio do pedido:** em vez de abrir o WhatsApp (o número da loja de
    exemplo é fictício), o botão mostra a mensagem exatamente como a loja
    receberia, com o título "Esta é a mensagem que a loja receberia" e o botão
    "Voltar ao cardápio".
  - **Painel `/admin` sem login:** usa o Test Backend do Sveltia CMS, já com os
    produtos, as fotos e as configurações da Doceria Exemplo. As alterações
    ficam só no navegador de quem testa, e um aviso no painel deixa isso claro.
- **Tema controlado pela página que embute o cardápio** (iframe): `?theme=light`
  ou `?theme=dark` na URL, ou a mensagem
  `{ type: 'cd-theme', theme: 'light' | 'dark' }` por `postMessage`. A troca é
  a mesma do botão de tema, mas a escolha não fica gravada no navegador do
  visitante. Vale com ou sem o modo demonstração.

### Segurança

- **Painel:** o Sveltia CMS tem versão fixa e conferência de integridade. Para
  atualizar, siga `docs/BUGS-E-CORRECOES.md`, item 9.
- **Cabeçalhos** (`public/_headers`): `/admin` não abre dentro de outro site e um
  SVG enviado não executa script. O cardápio continua podendo ser embutido.
- **Cupons:** data inválida, percentual acima de 100 ou valor zerado não valem. Os
  vencidos saem do site a cada publicação.
- **Pedido:** até 99 unidades por item, campos com tamanho máximo, e as observações
  não conseguem mais imitar a linha de total.
- **Conteúdo:** redes sociais só com link do domínio da própria rede, fotos só do
  próprio site e preço negativo recusado.

### Mudou por dentro

- Astro 7 e Vitest 5, com o mesmo visual.
- `previews` no `wrangler.jsonc`, exigido pela prévia de branch da Cloudflare.
- Dependabot semanal para npm e GitHub Actions. O Sveltia do `/admin` continua com
  atualização manual (`docs/BUGS-E-CORRECOES.md`, item 9).
- GitHub Actions roda testes, tipos, lint e build em cada PR para a `main`.

## 2026-11-18

### Melhorado

- **Rodapé mais baixo e organizado:** no computador, marca e horário à
  esquerda, Sobre · Contato no centro e os ícones à direita, com uma linha de
  base para o "© ano" e o crédito. No celular, tudo alinhado à esquerda em
  poucas linhas. Mesmo conteúdo e mesmas cores; o rodapé ficou cerca de 35%
  mais baixo no celular e 45% no computador.
- **Horário de pedidos e redes sociais no painel** (Configurações → Rodapé): o
  horário é escolhido em menus (dia inicial, dia final e horas, de meia em meia
  hora) e vira um texto padronizado, como "Pedidos de terça a sábado, das 9h às
  18h"; pode ser desligado a qualquer momento. As redes (Instagram, TikTok,
  Facebook, Pinterest, X, YouTube e Threads) são adicionadas, ligadas ou
  desligadas uma a uma. Cada rede só pode ser salva com o link do perfil, e
  só aparece no site com ele. As mesmas redes viram botões na página Contato.

### Mudou

- O rodapé não tem mais o atalho do WhatsApp: ele fica no botão dedicado da
  página Contato.
- O crédito do rodapé passou a mostrar o nick do desenvolvedor no GitHub:
  "Site feito por lukasuvinha".
- Página Sobre: o botão para o cardápio é sempre "Ver Cardápio"; o texto dele
  deixou de ser editável no painel.

## 2026-11-17

Uma rodada de acabamento: o cardápio ficou mais fluido no celular e no
computador, as páginas Sobre e Contato ganharam conteúdo editável e o rodapé
ficou mais útil. Cores e textos do design aprovado não mudaram.

### Novo

- **Arraste para fechar:** no celular, o detalhe do produto e o carrinho
  fecham ao arrastar o painel para baixo, pela alça, pelo topo ou pelo
  conteúdo quando ele está no início. Um arrasto curto devolve o painel ao
  lugar.
- **Páginas Sobre e Contato editáveis no painel** (Configurações → Página
  Sobre / Página Contato):
  - **Sobre:** foto opcional, texto em tom pessoal e botão para o cardápio.
  - **Contato:** botão principal do WhatsApp, Instagram e a seção "Como
    encomendar" (antecedência, região de entrega, retirada e formas de
    pagamento).
  - O que ficar em branco não aparece.
- **Rodapé mais útil:** atalhos para o WhatsApp e o Instagram da loja, linha
  opcional com o horário de pedidos e um crédito discreto "Site feito por …",
  que pode ser desligado em `src/config/site.ts`. Combine com o cliente antes de
  publicar.

### Melhorado

- **Nada se mexe ao abrir o carrinho ou o detalhe no computador:** a página não
  "salta" mais para o lado, o fundo escurecido cobre a tela inteira e os dois
  painéis flutuam a 24px das bordas da janela.
- **Botão flutuante do carrinho:** no celular, para logo acima do rodapé, sem
  cobrir os links nem tremer na rolagem.
- **Detalhe do produto abre sem engasgo:** a foto já está pronta quando a
  animação começa, e o toque nos cards não mostra mais o realce azul do
  celular.
- **Troca de tema uniforme:** o claro/escuro muda a página inteira de uma vez,
  com um leve esmaecimento nos navegadores que suportam (instantâneo nos
  demais ou para quem prefere menos movimento).
- **Acessibilidade:** o botão flutuante escondido (carrinho vazio) não recebe
  mais foco pelo teclado.

### Mudou

- A página "Desenvolvedor" foi desativada; o crédito agora fica no rodapé de
  todas as páginas.
- Documentação revista: README, guia do template e documentos em `docs/`
  atualizados para o visual e as funcionalidades atuais.

## 2026-11-14

Redesign completo no estilo **Material You (Material 3)**, com paleta quente de
confeitaria. As regras de negócio (carrinho, cupons, entrega/retirada, fornada,
mensagem do WhatsApp e número do pedido) não mudaram.

### Novo

- **Novo visual:** barra superior e bloco do topo em rosa, chips de categoria,
  cards coloridos por categoria com botão "+" e fontes Outfit + Roboto.
- **Detalhe do produto sem sair do cardápio:** abre em bottom sheet no celular e
  em janela central no desktop. A página `/produto/...` continua existindo, com o
  mesmo visual.
- **Carrinho em etapas** (carrinho → dados → confirmação) deslizando para o lado,
  com botão flutuante no celular, aviso "adicionado" com atalho "Ver", cupom
  removível e confirmação animada.
- **Cor por categoria:** campo opcional "Cor" no painel (morango, caramelo,
  cacau, baunilha ou neutro). Sem cor escolhida, o site distribui as cores
  sozinho.
- **Tema alternativo "confeitaria"** (o visual anterior, verde e dourado): para
  usar, troque uma linha em `src/config/theme.ts`.
- Animações no padrão Material 3, desligadas para quem prefere menos movimento.

### Acessibilidade

- Janelas (detalhe, carrinho, foto ampliada) prendem o foco, fecham com Esc ou
  com toque no fundo e devolvem o foco ao fechar.
- Alvos de toque de no mínimo 44px e contraste AA conferido por teste nos dois
  temas e nos modos claro e escuro.

## 2026-11-13

O template virou um produto genérico: a marca de origem saiu e entrou uma loja
fictícia, a **Doceria Exemplo**. O visual continua o mesmo.

### Novo

- **Identidade da loja num só lugar:** `src/config/site.ts` reúne nome, slogan,
  descrição para SEO, logo, imagem de compartilhamento, WhatsApp, Instagram,
  título da mensagem do pedido, prefixo do número do pedido e créditos do
  desenvolvedor. Layout, cabeçalho, rodapé, páginas e mensagem do WhatsApp
  leem esses valores.
- **Tema centralizado:** cores, fontes, raios de borda e sombras viraram tokens
  em `src/styles/theme.css` (tema "confeitaria", com modo claro e escuro), mais
  `src/config/theme.ts` para as fontes e o `theme-color`. O topo do arquivo
  explica como criar um tema novo.
- **Loja de demonstração:** 10 produtos em 4 categorias (um esgotado), com
  ilustrações próprias, e o cupom de exemplo `BEMVINDO10`.
- **Logo e imagem de compartilhamento genéricos** (`public/logo.svg` e
  `public/og-image.png`, 1200×630). O guia `docs/LOGO.md` agora explica como
  trocá-los.
- Novo teste `tests/theme.test.ts`, que barra cores, fontes, raios e sombras
  fixos fora do tema.

### Mudou

- Prefixo das classes CSS e das chaves do `localStorage` passou a ser `cd-`
  ("cardápio digital"), sem referência à marca de origem.
- Nome do pacote e do worker: `cardapio-digital`.
- Número do pedido usa o prefixo configurável (`DE1234` na loja de exemplo).
- Testes que dependiam da marca de origem agora leem os valores de `site.ts`.

### Corrigido

- O build não avisa mais que a collection de cupons está vazia.
- A página 404 e a confirmação do pedido apontavam para um logo que não
  existia; a og-image referenciada também não existia.

## 2026-10-30

### Novo

- **Banner "Próxima fornada"** no topo do cardápio, configurável pelo painel
  (**Configurações → Próxima Fornada**): liga/desliga geral, data e hora exatas
  ou um aviso genérico "Em preparação". Vem **desligado** por padrão; o arquivo
  `src/content/configuracoes/fornada.json` traz só um exemplo fictício.

### Corrigido

- O painel recusava salvar um cupom com o campo opcional **"Hora"** em branco.
- O painel podia deixar de abrir com o erro _"The `accept` option must be a
  string"_: o campo de foto agora usa `accept` como texto separado por vírgulas.

### Testes e documentação

- Novos testes para o banner (regras e renderização) e guardas no `config.yml`
  para as duas correções acima.
- Documentação atualizada em `docs/CUPONS-E-PEDIDOS.md`,
  `docs/BUGS-E-CORRECOES.md` (itens 8 e 9) e `docs/TESTES.md`.
