Layout Map — SUBITA VAULT (Dark Editorial)
Tokens rápidos (pra manter consistência)

Container

maxW: 1120px

px: 24px (mobile), 32px (>= md)

sectionGap: 56px (mobile), 72px (>= md)

Cores

bg: #010001 (preto profundo)

bg2: #150014 (preto com roxo leve – pra blocos/hover)

text: rgba(255,255,255,0.92)

muted: rgba(255,255,255,0.62)

hairline: rgba(255,255,255,0.10)

accentHot: #FD6205

accentMagenta: #97025A

accentViolet: #590283

Tipografia

H1: 40–56px (só no featured/title principal)

H2: 18–22px (títulos de seção)

Meta: 12px (tracking leve, uppercase opcional)

Body: 14–16px (curto)

Rotas

/ → Home (Featured + Grid)

/v/[slug] → Vídeo (player + editorial)

/archive → Arquivo (lista editorial)

/series → Séries (coleções)

/about → Manifesto

/admin/* → Admin



1) Home (Featured + Grid)
<RootLayout bg="#010001">
  <Header />
  <Main>
    <PageFrame maxW=1120 px=24..32>

      <HeroIntro />           // curto e editorial (opcional)
      <FeaturedSection />     // 1 vídeo destacado
      <GridSection />         // grid de vídeos (paginado)
      <FooterMark />          // assinatura

    </PageFrame>
  </Main>
</RootLayout>


Header
<Header sticky>
  <Container>
    <Brand>SUBITA VAULT</Brand>

    <Nav>
      <NavLink href="/">Arquivo</NavLink>  // ativo
      <NavLink href="/series">Séries</NavLink>
      <NavLink href="/about">Sobre</NavLink>
      <NavLink href="/admin" subtle>Admin</NavLink>
    </Nav>
  </Container>

  <Hairline />
</Header>
Detalhes

HeaderHeight: 64px

Hairline: 1px hairline

Link ativo: texto normal + bullet “•” em accentHot







HeroIntro (opcional, mas recomendado)

Serve pra “texto fundacional” bem curto.
<HeroIntro>
  <Kicker>Arquivo vivo</Kicker>
  <Title>recortes do cotidiano.</Title>
  <Sub>momentos simples. algo acontece por dentro.</Sub>
</HeroIntro>

Spacing

padding-top: 32–40px

gap: 8–12px



FeaturedSection
<FeaturedSection>
  <SectionHeader>
    <H2>Em destaque</H2>
    <MiniAction href="/archive">ver arquivo</MiniAction>
  </SectionHeader>

  <FeaturedCard onClick="/v/[slug]">
    <ThumbFrame ratio="16/9">
      <ThumbImage src={thumbUrl} />
      <ThumbOverlay />        // vinheta + grain leve
    </ThumbFrame>

    <FeaturedBody>
      <MetaLine>2026-02-09 • 02:13 • bastidores</MetaLine>

      <FeaturedTitle>
        <AccentDot color="accentHot">•</AccentDot>
        {title}
      </FeaturedTitle>

      <Excerpt>{excerpt}</Excerpt>
    </FeaturedBody>
  </FeaturedCard>
</FeaturedSection>



Detalhes do FeaturedCard

Não usar “card box” pesado

Sem sombra forte

Hover:

thumb scale 1.015

underline no título aparece (linha 1px accentMagenta com opacity 0.7)

cursor pointer

Spacing

FeaturedSection margin-top: 40px

gap: 16px (entre header e card)

FeaturedBody margin-top: 14–18px









GridSection
<GridSection>
  <SectionHeader>
    <H2>Últimos recortes</H2>
    <MetaHint>{total} publicações</MetaHint>
  </SectionHeader>

  <VideoGrid columns={{base:1, md:2, xl:3}} gap=28>
    {videos.map(video =>
      <VideoCard key=video.id href={"/v/"+video.slug}>
        <ThumbFrame ratio="16/9">
          <ThumbImage src={video.thumbUrl}/>
          <HoverLine />      // linha 1px aparece no hover (accentViolet)
        </ThumbFrame>

        <CardBody>
          <MetaLine>2026-02-09 • 02:13</MetaLine>
          <CardTitle>{video.title}</CardTitle>
        </CardBody>
      </VideoCard>
    )}
  </VideoGrid>

  <LoadMoreRow>
    <ButtonGhost>Carregar mais</ButtonGhost>
  </LoadMoreRow>
</GridSection>

Detalhes do VideoCard

CardTitle: 16–18px

hover: underline + linha fina no thumb

sem borda/box: só composição






Empty state do grid (quando não tem vídeo)
<EmptyState>
  <EmptyTitle>Ainda não há publicações.</EmptyTitle>
  <EmptyText>Quando algo acontecer, a gente publica.</EmptyText>

  <Actions>
    <ButtonPrimary href="/admin">Entrar no Admin</ButtonPrimary>
    <ButtonGhost href="/about">Ler o manifesto</ButtonGhost>
  </Actions>

  <MinimalArt />  // bloco abstrato sutil (vinheta + grain + 1 linha térmica)
</EmptyState>



FooterMark
<FooterMark>
  <Hairline />
  <FooterText>ainda acende.</FooterText>
</FooterMark>



2) Página do Vídeo /v/[slug]
<VideoPage>
  <Header />

  <Main>
    <PageFrame>

      <BackRow>
        <BackLink href="/"><- arquivo</BackLink>
      </BackRow>

      <VideoPlayerBlock>
        <ThumbOrPoster />      // opcional
        <YouTubeEmbed />       // responsivo 16:9
      </VideoPlayerBlock>

      <VideoInfo>
        <MetaLine>2026-02-09 • 02:13 • bastidores</MetaLine>
        <H1>{title}</H1>
        <Body>{description}</Body>
      </VideoInfo>

      <RelatedSection>
        <H2>Mais do arquivo</H2>
        <VideoGrid ... />      // 3 cards
      </RelatedSection>

      <FooterMark />
    </PageFrame>
  </Main>
</VideoPage>


Regra editorial

descrição curta (2–6 linhas)

sem sidebar cheia

3) Arquivo /archive (lista editorial)
<ArchivePage>
  <Header />
  <PageFrame>

    <SectionHeader>
      <H1>Arquivo</H1>
      <Sub>índice de publicações.</Sub>
    </SectionHeader>

    <ArchiveList>
      {videos.map(v =>
        <ArchiveRow href={"/v/"+v.slug}>
          <RowMeta>2026-02-09</RowMeta>
          <RowTitle>{v.title}</RowTitle>
          <RowMetaRight>02:13</RowMetaRight>
        </ArchiveRow>
      )}
    </ArchiveList>

    <FooterMark />
  </PageFrame>
</ArchivePage>


ArchiveRow

linha 1px separando

hover: texto + bullet em accentHot

4) Séries /series
<SeriesPage>
  <Header />
  <PageFrame>

    <SectionHeader>
      <H1>Séries</H1>
      <Sub>coleções do arquivo.</Sub>
    </SectionHeader>

    <SeriesGrid columns={{base:1, md:2}} gap=28>
      <SeriesCard>
        <SeriesTitle>bastidores</SeriesTitle>
        <SeriesMeta>12 vídeos</SeriesMeta>
      </SeriesCard>
    </SeriesGrid>

    <FooterMark />
  </PageFrame>
</SeriesPage>

5) Sobre /about (manifesto curtíssimo)
<AboutPage>
  <Header />
  <PageFrame>

    <Kicker>Sobre</Kicker>
    <H1>um instante de presença.</H1>

    <ManifestoText>
      a cidade não percebeu.
      mas algo aconteceu.
      você sentiu.
      e isso basta.
    </ManifestoText>

    <FooterMark />
  </PageFrame>
</AboutPage>

Interações mínimas (pra parecer premium)

Hover sempre discreto (1–2% zoom + underline)

Transições 160–220ms

Sem sombras fortes

Hairlines (linhas finas) para estrutura editorial

Checklist de implementação (ordem)

PageFrame + tokens (maxW, padding, hairline)

Header com links e estado ativo

FeaturedCard

VideoGrid + VideoCard

EmptyState editorial

Página do vídeo + related

/archive lista

/series (mesmo que simples)

/about manifesto