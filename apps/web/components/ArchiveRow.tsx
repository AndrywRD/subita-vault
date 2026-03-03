import Link from "next/link";
import type { CSSProperties } from "react";

import type { Video } from "@/lib/types";
import { formatPublishedDate, getVideoDuration, getVideoSeries } from "@/lib/video";

interface ArchiveRowProps {
  video: Video;
  index?: number;
  className?: string;
}

export function ArchiveRow({ video, index, className = "" }: ArchiveRowProps) {
  const order = index ? String(index).padStart(2, "0") : null;
  const style = {
    "--stagger": `${Math.min(index ?? 0, 18) * 38}ms`
  } as CSSProperties;

  return (
    <Link href={`/v/${video.slug}`} className={`archive-row ${className}`.trim()} style={style}>
      {order ? <span className="archive-row__index">{order}</span> : null}
      <span className="archive-row__date">{formatPublishedDate(video.published_at)}</span>
      <strong className="archive-row__title">{video.title}</strong>
      <span className="archive-row__duration">{getVideoDuration(video)}</span>
      <span className="archive-row__series">{getVideoSeries(video)}</span>
    </Link>
  );
}
