"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { EditorialVideoCard } from "@/components/EditorialVideoCard";
import { FooterMark } from "@/components/FooterMark";
import { Reveal } from "@/components/Reveal";
import { VideoPlayer } from "@/components/VideoPlayer";
import { getPublishedVideo, listPublishedVideos } from "@/lib/api";
import type { Video } from "@/lib/types";
import { excerpt, videoMeta } from "@/lib/video";

export default function VideoDetailPage() {
  const params = useParams<{ slug: string }>();
  const [video, setVideo] = useState<Video | null>(null);
  const [related, setRelated] = useState<Video[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [selected, list] = await Promise.all([
          getPublishedVideo(params.slug),
          listPublishedVideos(1, 8)
        ]);

        setVideo(selected);
        setRelated(list);
      } catch (requestError) {
        setError((requestError as Error).message);
      }
    }

    if (params.slug) {
      void load();
    }
  }, [params.slug]);

  const relatedVideos = useMemo(
    () => related.filter((item) => item.slug !== video?.slug).slice(0, 3),
    [related, video?.slug]
  );

  if (error) {
    return <p className="helper-text">{error}</p>;
  }

  if (!video) {
    return <p className="helper-text">carregando video...</p>;
  }

  return (
    <section className="editorial-stack">
      <Reveal>
        <div className="back-row">
          <Link href="/archive" className="back-link">
            {"\u2190 arquivo"}
          </Link>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <section className="video-player-block">
          <VideoPlayer title={video.title} src={video.public_url} />
        </section>
      </Reveal>

      <Reveal delay={110}>
        <section className="video-info-block">
          <p className="meta-line">{videoMeta(video)}</p>
          <h1 className="video-title">{video.title}</h1>
          <p className="video-description">{excerpt(video.description, 420)}</p>
        </section>
      </Reveal>

      {relatedVideos.length > 0 ? (
        <Reveal delay={130}>
          <section className="section-block">
            <div className="section-header">
              <h2>Mais do arquivo</h2>
            </div>
            <div className="video-grid video-grid--three">
              {relatedVideos.map((item, index) => (
                <EditorialVideoCard
                  key={item.id}
                  video={item}
                  index={index + 1}
                  emphasis={index === 0 ? "wide" : "default"}
                />
              ))}
            </div>
          </section>
        </Reveal>
      ) : null}

      <FooterMark />
    </section>
  );
}
