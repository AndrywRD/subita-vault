import type { Video } from "./types";
import { toSeriesLabel } from "./editorial";

export function formatPublishedDate(value: string | null): string {
  if (!value) {
    return "0000-00-00";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "0000-00-00";
  }

  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getVideoDuration(video: Video): string {
  const value = (video.duration_label ?? "").trim();
  return value.length > 0 ? value : "00:00";
}

export function getVideoSeries(video: Video): string {
  return toSeriesLabel(video.series);
}

export function videoMeta(video: Video): string {
  const separator = "\u2022";
  return `${formatPublishedDate(video.published_at)} ${separator} ${getVideoDuration(video)} ${separator} ${getVideoSeries(video)}`;
}

export function excerpt(text: string | null, maxLength = 130): string {
  if (!text) {
    return "registro breve do arquivo.";
  }
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength).trimEnd()}...`;
}
