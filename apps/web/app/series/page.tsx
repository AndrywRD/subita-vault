"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

import { FooterMark } from "@/components/FooterMark";
import { Reveal } from "@/components/Reveal";
import { listPublishedVideos } from "@/lib/api";
import { getSeriesDescription, normalizeSeriesValue, toSeriesLabel } from "@/lib/editorial";
import type { Video } from "@/lib/types";

interface SeriesItem {
  key: string;
  name: string;
  description: string;
  count: number;
}

export default function SeriesPage() {
  const [series, setSeries] = useState<SeriesItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const videos = await listPublishedVideos(1, 50);
        setSeries(buildSeries(videos));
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
          <p className="kicker">Coleções</p>
          <h1 className="page-headline">coleções do arquivo.</h1>
          <p className="hero-note">taxonomia editorial para leitura e navegacao.</p>
        </section>
      </Reveal>

      {loading ? <p className="helper-text">carregando coleções...</p> : null}
      {error ? <p className="helper-text">{error}</p> : null}

      {!loading && !error ? (
        <Reveal delay={120}>
          <section className="series-grid">
            {series.map((item, index) => (
              <article
                key={item.key}
                className="series-card series-card--animated"
                style={{ "--stagger": `${Math.min(index, 12) * 65}ms` } as CSSProperties}
              >
                <div className="series-card__head">
                  <span className="index-pill">{String(index + 1).padStart(2, "0")}</span>
                  <p className="meta-line">serie</p>
                </div>
                <h2>{item.name}</h2>
                <p className="series-card__description">{item.description}</p>
                <p className="series-card__count">{item.count} videos</p>
              </article>
            ))}
          </section>
        </Reveal>
      ) : null}

      <FooterMark />
    </section>
  );
}

function buildSeries(videos: Video[]): SeriesItem[] {
  const counts = new Map<string, SeriesItem>();

  for (const video of videos) {
    const normalizedSeries = normalizeSeriesValue(video.series);
    const key = normalizedSeries ?? (video.series?.trim().toLowerCase() || "arquivo");
    const current = counts.get(key);
    if (!current) {
      counts.set(key, {
        key,
        name: toSeriesLabel(video.series),
        description: getSeriesDescription(video.series),
        count: 1
      });
      continue;
    }

    current.count += 1;
  }

  return Array.from(counts.values())
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
