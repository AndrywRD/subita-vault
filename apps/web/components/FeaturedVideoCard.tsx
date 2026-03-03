import Link from "next/link";
import type { CSSProperties } from "react";

import { getVideoThumbnailUrl } from "@/lib/thumb";
import type { Video } from "@/lib/types";
import { excerpt, videoMeta } from "@/lib/video";

interface FeaturedVideoCardProps {
  video: Video;
  index?: number;
}

export function FeaturedVideoCard({ video, index = 1 }: FeaturedVideoCardProps) {
  const order = String(index).padStart(2, "0");
  const thumbUrl = getVideoThumbnailUrl(video.public_url);
  const thumbStyle = thumbUrl
    ? ({ backgroundImage: `url(${thumbUrl})` } as CSSProperties)
    : undefined;

  return (
    <Link href={`/v/${video.slug}`} className="featured-card">
      <div className="thumb-frame thumb-frame--featured">
        {thumbUrl ? <div className="thumb-media" style={thumbStyle} /> : null}
        <div className="thumb-overlay" />
      </div>
      <div className="featured-body">
        <div className="featured-body__meta">
          <span className="index-pill index-pill--featured">{order} / selected</span>
          <p className="meta-line">{videoMeta(video)}</p>
        </div>
        <h2>
          <span className="accent-dot">{"\u2022"}</span>
          {video.title}
        </h2>
        <p>{excerpt(video.description, 170)}</p>
      </div>
    </Link>
  );
}
