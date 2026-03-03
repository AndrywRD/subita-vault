# SUBITA Vault - Design Atual (Web)

Documento de referencia do estado atual do front-end em `apps/web`.
Escopo: direcao visual, estrutura de paginas, motion, componentes e contratos editoriais.
Data de referencia: 2026-02-09.

## 1. Direcao de Interface

O front segue uma linguagem editorial minimalista, escura e silenciosa:

- foco em curadoria, nao em dashboard
- muito respiro e hierarquia limpa
- acento termico usado como evento, nao como preenchimento constante
- leitura em ritmo de arquivo (metadados e separadores)
- animacao discreta, com entrada por camadas

## 2. Sistema Visual

## 2.1 Tokens (CSS Variables)

Origem: `apps/web/app/globals.css`.

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#010001` | fundo principal |
| `--bg2` | `#130012` | fundo secundario |
| `--text` | `rgba(255,255,255,0.92)` | texto principal |
| `--muted` | `rgba(255,255,255,0.62)` | texto de apoio/meta |
| `--hairline` | `rgba(255,255,255,0.1)` | linhas estruturais |
| `--accent-hot` | `#fd6205` | acento termico principal |
| `--accent-magenta` | `#97025a` | acento secundario |
| `--accent-violet` | `#590283` | acento secundario |
| `--danger` | `#ff4b5c` | acao destrutiva (admin) |
| `--frame-max` | `1120px` | largura editorial |

## 2.2 Tipografia

Origem: `apps/web/app/layout.tsx`.

- corpo/interface: `Space Grotesk`
- titulos editoriais: `Cormorant Garamond` (peso 500)

## 2.3 Hierarquia

- `kicker`: marcador curto, uppercase
- `page-headline`: titulo principal da pagina
- `meta-line`: linha editorial padrao
- `helper-text`: estado de carregamento/erro

## 3. Contrato Editorial de Metadados

Origem: `apps/web/lib/video.ts`, `apps/web/lib/editorial.ts`.

Formato padrao de metadados:

`YYYY-MM-DD | mm:ss|hh:mm:ss | serie`

Estado atual:

- data: `published_at` formatada para `YYYY-MM-DD`
- duracao: campo real `duration_label` (fallback `00:00`)
- serie: taxonomia editorial real (nao provider)

Taxonomia ativa:

- `bastidores`
- `curtas`
- `ensaios`
- `experimentos`
- `processos`

## 4. Motion e Interacao

## 4.1 Principio

Motion invisivel: entrada suave para reforcar leitura, sem chamar mais atencao que o conteudo.

## 4.2 Reveal por secao

Origem: `apps/web/components/Reveal.tsx`.

- `IntersectionObserver`
- `threshold: 0.18`
- `rootMargin: 0px 0px -8% 0px`
- delay configuravel por prop

## 4.3 Entrada do Header

Origem: `apps/web/components/SiteHeader.tsx`.

- monta com `opacity` + `translateY` curtos
- classe `is-mounted` aplicada apos pequeno delay

## 4.4 Stagger

- cards e linhas usam `--stagger` para atraso progressivo
- aplicado em home grid, archive list e series cards

## 4.5 Hover

- zoom leve em thumbs (micro movimento)
- underline em titulos/linhas
- bullet/linha termica acendendo
- sem sombras pesadas

## 4.6 Reduced Motion

- `prefers-reduced-motion` desativa animacoes/transicoes

## 5. Estrutura de Paginas

## 5.1 Home (`/`)

Arquivo: `apps/web/app/page.tsx`.

Comportamento:

- busca publicados em paginas de 7 (`PAGE_LIMIT = 7`)
- primeiro item vira featured
- restante aparece em `Grid` ou `List`
- modo inicial: `List` (indice de arquivo)
- paginacao por `Carregar mais`

Blocos:

- intro editorial curta (`Archive`, `recortes do cotidiano.`)
- empty state com CTA (`Entrar no Admin`, `Information`)
- featured (`Em destaque`)
- marcador forte de arquivo: `ALL RECORTES / INDICE / ARQUIVO VIVO`
- secao `Indice de recortes` com toggle `Grid`/`List`
- assinatura final: `ainda acende.`

List mode (arquivo):

- linha unica: `indice / data / titulo / duracao`
- `ArchiveRow` com hover de underline + bullet termico

Grid mode (visual):

- `video-grid--matrix`
- cards `default`, `wide`, `tall`
- metadados em evidencia, visual sem "caixa pesada"

## 5.2 Archive (`/archive`)

Arquivo: `apps/web/app/archive/page.tsx`.

- indice editorial completo em 1 coluna
- `PAGE_LIMIT = 20`
- linhas com indice, data, titulo e duracao

## 5.3 Video Detail (`/v/[slug]`)

Arquivo: `apps/web/app/v/[slug]/page.tsx`.

- link de volta para arquivo
- player principal 16:9
- metadados + titulo + descricao curta
- secao `Mais do arquivo` com 3 relacionados

## 5.4 Series (`/series`)

Arquivo: `apps/web/app/series/page.tsx`.

- agrupamento por taxonomia editorial (nao provider)
- cards simples com indice + nome + quantidade

## 5.5 Information (`/information`)

Arquivo: `apps/web/app/information/page.tsx`.

- manifesto curto em coluna editorial
- bloco de contato separado por hairline e espaco
- em desktop (`>= 960px`) usa duas colunas (`information-layout`)

## 5.6 Admin

Arquivos:

- `apps/web/app/admin/login/page.tsx`
- `apps/web/app/admin/videos/page.tsx`
- `apps/web/app/admin/videos/new/page.tsx`
- `apps/web/app/admin/videos/[id]/edit/page.tsx`

Estado atual do formulario:

- create/edit incluem `serie editorial` e `duracao`
- validacao de duracao no input: `^(\\d{2}:\\d{2}|\\d{2}:\\d{2}:\\d{2})$`
- publicacao por URL de YouTube/Vimeo

## 6. Componentes Essenciais

## 6.1 `SiteHeader`

- marca `SUBITA VAULT`
- nav: `Archive / Series / Information / Admin`
- estado ativo com detalhe termico
- hairline inferior fixa

## 6.2 `FeaturedVideoCard`

- thumb 16:9 abstrata (frame + overlay)
- `index-pill` + `meta-line`
- titulo principal com bullet termico

## 6.3 `EditorialVideoCard`

- meta no topo
- thumb minimal com linha de hover
- variacoes de enfase (`default`, `wide`, `tall`)

## 6.4 `ArchiveRow`

- layout de indice em linha unica
- ordem visual padrao de arquivo
- hover discreto (underline + acento)

## 6.5 `VideoPlayer`

Origem: `apps/web/components/VideoPlayer.tsx`.

- suporta:
  - `youtube.com/watch`
  - `youtube.com/shorts`
  - `youtube.com/embed`
  - `youtu.be`
  - `vimeo.com`
  - `player.vimeo.com/video/...`
- fallback para URL ausente ou nao suportada

## 7. Rotas e Compatibilidade

Rotas ativas:

- `/`
- `/archive`
- `/series`
- `/information`
- `/v/[slug]`
- `/admin/login`
- `/admin/videos`
- `/admin/videos/new`
- `/admin/videos/[id]/edit`

Redirecionamentos:

- `/about` -> `/information`
- `/videos` -> `/archive`
- `/videos/[slug]` -> `/v/[slug]`
- `/admin` -> `/admin/videos`

## 8. Responsividade e A11y

- breakpoints principais: `720`, `768`, `960`, `1200`
- matrix do feed colapsa para 1 coluna no mobile
- `view-toggle` com `:focus-visible`
- contraste alto em texto principal
- `prefers-reduced-motion` respeitado

## 9. Limitacoes Atuais

- thumbs de video ainda sao abstratas (nao ha thumbnail real por item)
- pagina de series usa amostra inicial de ate 50 publicados para contagem
- total exibido na home reflete itens carregados no cliente, nao total global do banco

## 10. Mapa Rapido de Arquivos

- `apps/web/app/layout.tsx`
- `apps/web/app/globals.css`
- `apps/web/app/page.tsx`
- `apps/web/app/archive/page.tsx`
- `apps/web/app/series/page.tsx`
- `apps/web/app/information/page.tsx`
- `apps/web/app/v/[slug]/page.tsx`
- `apps/web/components/SiteHeader.tsx`
- `apps/web/components/Reveal.tsx`
- `apps/web/components/FeaturedVideoCard.tsx`
- `apps/web/components/EditorialVideoCard.tsx`
- `apps/web/components/ArchiveRow.tsx`
- `apps/web/components/VideoPlayer.tsx`
- `apps/web/lib/video.ts`
- `apps/web/lib/editorial.ts`

## 11. Regra de Evolucao

Ao criar novas telas/componentes:

- reutilizar tokens antes de criar novas cores
- priorizar hairline + espacamento em vez de box pesada
- manter acento termico em baixa frequencia
- preservar hierarquia editorial (kicker, headline, meta-line)
- manter motion discreto com `Reveal` e stagger leve
