interface VideoPlayerProps {
  title: string;
  src: string | null;
}

function getEmbedUrl(src: string): string | null {
  try {
    const url = new URL(src);
    const host = url.hostname.replace("www.", "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v");
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (url.pathname.startsWith("/shorts/")) {
        const id = url.pathname.split("/")[2];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (url.pathname.startsWith("/embed/")) {
        return src;
      }
    }

    if (host === "vimeo.com") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
    if (host === "player.vimeo.com" && url.pathname.startsWith("/video/")) {
      return src;
    }
  } catch {
    return null;
  }

  return null;
}

export function VideoPlayer({ title, src }: VideoPlayerProps) {
  if (!src) {
    return (
      <section className="player player--empty">
        <p>Fonte de video ainda nao publicada.</p>
      </section>
    );
  }

  const embedUrl = getEmbedUrl(src);
  if (!embedUrl) {
    return (
      <section className="player player--empty">
        <p>Fonte de video nao suportada.</p>
        <a href={src} target="_blank" rel="noreferrer">
          abrir fonte original
        </a>
      </section>
    );
  }

  return (
    <section className="player">
      <iframe
        title={title}
        src={embedUrl}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="player-embed"
      />
    </section>
  );
}
