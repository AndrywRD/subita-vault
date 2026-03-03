"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { AdminGuard } from "@/components/AdminGuard";
import { Reveal } from "@/components/Reveal";
import { deleteVideo, getAdminVideo, publishVideo, unpublishVideo, updateAdminVideo } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { EDITORIAL_SERIES } from "@/lib/editorial";
import type { Video } from "@/lib/types";

export default function EditVideoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [video, setVideo] = useState<Video | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [series, setSeries] = useState<string>("processos");
  const [durationLabel, setDurationLabel] = useState("00:00");
  const [sourceUrl, setSourceUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const token = getToken();
      if (!token) {
        setError("Missing admin token.");
        return;
      }

      try {
        const item = await getAdminVideo(token, params.id);
        setVideo(item);
        setTitle(item.title);
        setDescription(item.description ?? "");
        setSeries(item.series ?? "processos");
        setDurationLabel(item.duration_label ?? "00:00");
        setSourceUrl(item.public_url ?? "");
      } catch (requestError) {
        setError((requestError as Error).message);
      }
    }

    if (params.id) {
      void load();
    }
  }, [params.id]);

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = getToken();
    if (!token || !video) {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const updated = await updateAdminVideo(token, video.id, {
        title,
        description,
        series,
        duration_label: durationLabel
      });
      setVideo(updated);
      setSaving(false);
    } catch (requestError) {
      setError((requestError as Error).message);
      setSaving(false);
    }
  }

  async function onPublish() {
    const token = getToken();
    if (!token || !video) {
      return;
    }

    try {
      const updated = await publishVideo(token, video.id, sourceUrl);
      setVideo(updated);
    } catch (requestError) {
      setError((requestError as Error).message);
    }
  }

  async function onUnpublish() {
    const token = getToken();
    if (!token || !video) {
      return;
    }

    try {
      const updated = await unpublishVideo(token, video.id);
      setVideo(updated);
    } catch (requestError) {
      setError((requestError as Error).message);
    }
  }

  async function onDelete() {
    const token = getToken();
    if (!token || !video) {
      return;
    }
    if (!window.confirm("Delete this video (soft delete)?")) {
      return;
    }

    try {
      await deleteVideo(token, video.id);
      router.push("/admin/videos");
    } catch (requestError) {
      setError((requestError as Error).message);
    }
  }

  return (
    <AdminGuard>
      <Reveal>
        <section className="admin-shell">
          <div className="admin-shell__head">
            <p className="kicker">Admin</p>
            <h1 className="page-title">Edit Video</h1>
            {video ? (
              <p className="helper-text">
                Status: {video.status} | Slug: {video.slug}
              </p>
            ) : (
              <p className="helper-text">Loading...</p>
            )}
          </div>
          {video ? (
            <form className="form-grid" onSubmit={onSave}>
              <label>
                Title
                <input value={title} onChange={(event) => setTitle(event.target.value)} required />
              </label>
              <label>
                Description
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} />
              </label>
              <label>
                Serie editorial
                <select value={series} onChange={(event) => setSeries(event.target.value)}>
                  {EDITORIAL_SERIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Duracao (mm:ss ou hh:mm:ss)
                <input
                  value={durationLabel}
                  onChange={(event) => setDurationLabel(event.target.value)}
                  placeholder="02:13"
                  pattern="^(\\d{2}:\\d{2}|\\d{2}:\\d{2}:\\d{2})$"
                  required
                />
              </label>
              <label>
                YouTube/Vimeo URL
                <input
                  value={sourceUrl}
                  onChange={(event) => setSourceUrl(event.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </label>
              <div className="button-row admin-actions">
                <button className="button" type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Metadata"}
                </button>
                <button className="button" type="button" onClick={onPublish}>
                  Publish / Republish
                </button>
                <button className="button button--secondary" type="button" onClick={onUnpublish}>
                  Unpublish
                </button>
                <button className="button button--danger" type="button" onClick={onDelete}>
                  Delete
                </button>
                <button
                  className="button button--secondary"
                  type="button"
                  onClick={() => router.push("/admin/videos")}
                >
                  Back
                </button>
              </div>
            </form>
          ) : null}
          {error ? <p className="helper-text">{error}</p> : null}
        </section>
      </Reveal>
    </AdminGuard>
  );
}
