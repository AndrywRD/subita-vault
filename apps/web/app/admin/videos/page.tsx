"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AdminGuard } from "@/components/AdminGuard";
import { Reveal } from "@/components/Reveal";
import { VideoCard } from "@/components/VideoCard";
import { listAdminVideos } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import type { Video } from "@/lib/types";

export default function AdminVideosPage() {
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const token = getToken();
      if (!token) {
        return;
      }

      try {
        const items = await listAdminVideos(token);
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
    <AdminGuard>
      <Reveal>
        <section className="admin-shell">
          <div className="admin-shell__head">
            <p className="kicker">Admin</p>
            <h1 className="page-title">Admin Videos</h1>
            <p className="helper-text">Create drafts, define serie/duracao, publish via YouTube/Vimeo, and curate metadata.</p>
          </div>
          <div className="button-row admin-actions">
            <Link href="/admin/videos/new" className="button">
              New Video
            </Link>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => {
                clearToken();
                router.push("/admin/login");
              }}
            >
              Logout
            </button>
          </div>
          {loading ? <p className="helper-text">Loading...</p> : null}
          {error ? <p className="helper-text">{error}</p> : null}
          <div className="grid admin-grid">
            {videos.map((video, index) => (
              <VideoCard key={video.id} video={video} admin index={index + 1} />
            ))}
          </div>
        </section>
      </Reveal>
    </AdminGuard>
  );
}
