import Link from "next/link";
import type { CSSProperties } from "react";

import { getVideoThumbnailUrl } from "@/lib/thumb";
import type { Video } from "@/lib/types";
import { videoMeta } from "@/lib/video";

type CardEmphasis = "default" | "wide" | "tall";

interface EditorialVideoCardProps {
  video: Video;
  href?: string;
  index?: number;
  emphasis?: CardEmphasis;
}

export function EditorialVideoCard({ video, href, index, emphasis = "default" }: EditorialVideoCardProps) {
  const target = href ?? `/v/${video.slug}`;
  const order = index ? String(index).padStart(2, "0") : null;
  const thumbUrl = getVideoThumbnailUrl(video.public_url);
  const style = {
    "--stagger": `${Math.min(index ?? 0, 12) * 55}ms`
  } as CSSProperties;

  return (
    <Link href={target} className={`editorial-card editorial-card--${emphasis}`} style={style}>
      <div className="editorial-card__head">
        {order ? <span className="index-pill">{order}</span> : null}
        <p className="meta-line">{videoMeta(video)}</p>
      </div>
      <div className="thumb-frame">
        {thumbUrl ? <div className="thumb-media" style={{ backgroundImage: `url(${thumbUrl})` }} /> : null}
        <div className="thumb-overlay" />
        <div className="thumb-hover-line" />
      </div>
      <div className="editorial-card__body">
        <h3>{video.title}</h3>
      </div>
    </Link>
  );
}
