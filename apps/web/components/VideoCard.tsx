import Link from "next/link";
import type { CSSProperties } from "react";

import type { Video } from "@/lib/types";
import { videoMeta } from "@/lib/video";

interface VideoCardProps {
  video: Video;
  admin?: boolean;
  index?: number;
}

export function VideoCard({ video, admin = false, index }: VideoCardProps) {
  const href = admin ? `/admin/videos/${video.id}/edit` : `/v/${video.slug}`;
  const order = index ? String(index).padStart(2, "0") : null;
  const style = {
    "--stagger": `${Math.min(index ?? 0, 18) * 42}ms`
  } as CSSProperties;

  return (
    <Link href={href} className="video-card" style={style}>
      <article className="video-card__article">
        <div className="video-card__head">
          {order ? <span className="index-pill">{order}</span> : null}
          <p className="video-card__status">{video.status}</p>
        </div>
        <p className="video-card__meta">{videoMeta(video)}</p>
        <h3>{video.title}</h3>
        <p className="video-card__description">{video.description ?? "sem descricao"}</p>
      </article>
    </Link>
  );
}
