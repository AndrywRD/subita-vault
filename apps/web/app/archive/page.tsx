"use client";

import { useEffect, useState } from "react";

import { ArchiveRow } from "@/components/ArchiveRow";
import { FooterMark } from "@/components/FooterMark";
import { Reveal } from "@/components/Reveal";
import { listPublishedVideos } from "@/lib/api";
import type { Video } from "@/lib/types";

const PAGE_LIMIT = 20;

export default function ArchivePage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const items = await listPublishedVideos(1, PAGE_LIMIT);
        setVideos(items);
      } catch (requestError) {
        setError((requestError as Error).message);
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  return (
    <section className="editorial-stack">
      <Reveal>
        <section className="section-block section-block--tight">
          <p className="kicker">Índice</p>
          <h1 className="page-headline">índice de publicações.</h1>
          <p className="hero-note">lista editorial completa do vault.</p>
        </section>
      </Reveal>

      {loading ? <p className="helper-text">carregando índice...</p> : null}
      {error ? <p className="helper-text">{error}</p> : null}

      {!loading && !error ? (
        <Reveal delay={120}>
          <section className="archive-list archive-list--long">
            {videos.map((video, index) => (
              <ArchiveRow key={video.id} video={video} index={index + 1} className="archive-row--animated" />
            ))}
          </section>
        </Reveal>
      ) : null}

      <FooterMark />
    </section>
  );
}
