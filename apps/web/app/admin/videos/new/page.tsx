"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { AdminGuard } from "@/components/AdminGuard";
import { Reveal } from "@/components/Reveal";
import { createAdminVideo, publishVideo } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { EDITORIAL_SERIES } from "@/lib/editorial";

export default function NewVideoPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [series, setSeries] = useState<string>("processos");
  const [durationLabel, setDurationLabel] = useState("00:00");
  const [sourceUrl, setSourceUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const token = getToken();
    if (!token) {
      setError("Missing admin token.");
      return;
    }

    setSubmitting(true);
    try {
      const draft = await createAdminVideo(token, {
        title,
        description,
        series,
        duration_label: durationLabel
      });
      await publishVideo(token, draft.id, sourceUrl);
      router.push("/admin/videos");
    } catch (requestError) {
      setError((requestError as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <AdminGuard>
      <Reveal>
        <section className="admin-shell">
          <div className="admin-shell__head">
            <p className="kicker">Admin</p>
            <h1 className="page-title">New Video</h1>
            <p className="helper-text">Create a catalog item and publish with YouTube or Vimeo URL.</p>
          </div>
          <form className="form-grid" onSubmit={onSubmit}>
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
                required
              />
            </label>
            <div className="button-row admin-actions">
              <button type="submit" className="button" disabled={submitting}>
                {submitting ? "Publishing..." : "Create + Publish"}
              </button>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => router.push("/admin/videos")}
              >
                Cancel
              </button>
            </div>
            {error ? <p className="helper-text">{error}</p> : null}
          </form>
        </section>
      </Reveal>
    </AdminGuard>
  );
}
