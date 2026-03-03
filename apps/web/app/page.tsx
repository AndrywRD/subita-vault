"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ArchiveRow } from "@/components/ArchiveRow";
import { EditorialVideoCard } from "@/components/EditorialVideoCard";
import { FeaturedVideoCard } from "@/components/FeaturedVideoCard";
import { FooterMark } from "@/components/FooterMark";
import { Reveal } from "@/components/Reveal";
import { listPublishedVideosPage } from "@/lib/api";
import type { Video } from "@/lib/types";

const PAGE_LIMIT = 7;

export default function HomePage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [totalVideos, setTotalVideos] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function initialLoad() {
      try {
        const result = await listPublishedVideosPage(1, PAGE_LIMIT);
        setVideos(result.items);
        setTotalVideos(result.total);
        setHasMore(result.items.length === PAGE_LIMIT);
      } catch (requestError) {
        setError((requestError as Error).message);
      } finally {
        setLoading(false);
      }
    }

    void initialLoad();
  }, []);

  async function loadMore() {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const result = await listPublishedVideosPage(nextPage, PAGE_LIMIT);
      setVideos((current) => [...current, ...result.items]);
      setTotalVideos(result.total);
      setPage(nextPage);
      setHasMore(result.items.length === PAGE_LIMIT);
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setLoadingMore(false);
    }
  }

  const [featured, ...gridVideos] = videos;
  const archiveCountLabel =
    totalVideos === null
      ? `carregados: ${videos.length}`
      : `acervo: ${totalVideos} | carregados: ${videos.length}`;

  return (
    <section className="editorial-stack">
      <Reveal>
        <section className="hero-intro">
          <p className="kicker">Archive</p>
          <h1>recortes do cotidiano.</h1>
          <p className="hero-sub">momentos simples. algo acontece por dentro.</p>
          <p className="hero-note">estrutura de arquivo vivo, com leitura em ritmo lento.</p>
        </section>
      </Reveal>

      {loading ? <p className="helper-text">carregando arquivo...</p> : null}
      {error ? <p className="helper-text">{error}</p> : null}

      {!loading && videos.length === 0 ? (
        <Reveal delay={80}>
          <section className="empty-state">
            <h2>Ainda não há publicações.</h2>
            <p>Quando algo acontecer, a gente publica.</p>
            <div className="button-row">
              <Link href="/admin/login" className="button button--ghost">
                Entrar no Admin
              </Link>
              <Link href="/information" className="button button--ghost">
                Information
              </Link>
            </div>
          </section>
        </Reveal>
      ) : null}

      {featured ? (
        <Reveal delay={100}>
          <section className="section-block section-block--featured">
            <div className="section-header">
              <h2>Em destaque</h2>
              <Link href="/archive" className="mini-action">
                ver arquivo
              </Link>
            </div>
            <FeaturedVideoCard video={featured} index={1} />
          </section>
        </Reveal>
      ) : null}

      {videos.length > 0 ? (
        <Reveal delay={120}>
          <section className="section-block">
            <div className="archive-marker">
              <p className="archive-marker__title">ALL RECORTES</p>
              <div className="hairline" />
              <div className="archive-marker__row">
                <p className="archive-marker__label">ÍNDICE</p>
                <div className="section-header__right">
                  <p className="meta-hint">ARQUIVO VIVO | {archiveCountLabel}</p>
                  <div className="view-toggle">
                    <button
                      type="button"
                      className={viewMode === "grid" ? "is-active" : ""}
                      onClick={() => setViewMode("grid")}
                    >
                      Grid
                    </button>
                    <button
                      type="button"
                      className={viewMode === "list" ? "is-active" : ""}
                      onClick={() => setViewMode("list")}
                    >
                      List
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {viewMode === "grid" ? (
              <div className="video-grid video-grid--matrix">
                {gridVideos.map((video, index) => (
                  <EditorialVideoCard
                    key={video.id}
                    video={video}
                    index={index + 2}
                    emphasis={getCardEmphasis(index)}
                  />
                ))}
              </div>
            ) : (
              <div className="archive-list">
                {videos.map((video, index) => (
                  <ArchiveRow
                    key={video.id}
                    video={video}
                    index={index + 1}
                    className="archive-row--animated"
                  />
                ))}
              </div>
            )}

            {hasMore ? (
              <div className="load-more-row">
                <button type="button" className="button button--ghost" onClick={loadMore} disabled={loadingMore}>
                  {loadingMore ? "carregando..." : "Carregar mais"}
                </button>
              </div>
            ) : null}
          </section>
        </Reveal>
      ) : null}

      <FooterMark />
    </section>
  );
}

function getCardEmphasis(index: number): "default" | "wide" | "tall" {
  if (index === 0 || index % 6 === 4) {
    return "wide";
  }
  if (index % 5 === 2) {
    return "tall";
  }
  return "default";
}
