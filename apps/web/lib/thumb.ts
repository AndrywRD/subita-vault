export function getVideoThumbnailUrl(src: string | null): string | null {
  if (!src) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }

  const host = url.hostname.replace("www.", "").toLowerCase();

  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
  }

  if (host === "youtube.com" || host === "m.youtube.com") {
    if (url.pathname === "/watch") {
      const id = url.searchParams.get("v");
      return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
    }
    if (url.pathname.startsWith("/shorts/")) {
      const id = url.pathname.split("/")[2];
      return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
    }
    if (url.pathname.startsWith("/embed/")) {
      const id = url.pathname.split("/")[2];
      return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
    }
  }

  if (host === "vimeo.com") {
    const id = url.pathname
      .split("/")
      .filter(Boolean)
      .find((segment) => /^\d+$/.test(segment));
    return id ? `https://vumbnail.com/${id}.jpg` : null;
  }

  if (host === "player.vimeo.com" && url.pathname.startsWith("/video/")) {
    const id = url.pathname.split("/").filter(Boolean)[1];
    return id && /^\d+$/.test(id) ? `https://vumbnail.com/${id}.jpg` : null;
  }

  return null;
}
