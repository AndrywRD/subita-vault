import { TokenResponse, Video } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

function buildUrl(path: string, params?: Record<string, string | number | undefined>): string {
  const url = new URL(path, API_BASE);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function request<T>(
  path: string,
  init?: RequestInit,
  params?: Record<string, string | number | undefined>
): Promise<T> {
  const response = await fetch(buildUrl(path, params), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.detail) {
        message = body.detail;
      }
    } catch {
      // ignore parse failure
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function parseHeaderInt(value: string | null, fallback: number): number {
  if (!value) {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function login(email: string, password: string): Promise<TokenResponse> {
  return request<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function listPublishedVideosPage(
  page = 1,
  limit = 12
): Promise<{ items: Video[]; total: number; page: number; limit: number }> {
  const response = await fetch(buildUrl("/videos", { page, limit }), {
    cache: "no-store"
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.detail) {
        message = body.detail;
      }
    } catch {
      // ignore parse failure
    }
    throw new Error(message);
  }

  const items = (await response.json()) as Video[];
  return {
    items,
    total: parseHeaderInt(response.headers.get("x-total-count"), items.length),
    page: parseHeaderInt(response.headers.get("x-page"), page),
    limit: parseHeaderInt(response.headers.get("x-limit"), limit)
  };
}

export async function listPublishedVideos(page = 1, limit = 12): Promise<Video[]> {
  const result = await listPublishedVideosPage(page, limit);
  return result.items;
}

export function getPublishedVideo(slug: string): Promise<Video> {
  return request<Video>(`/videos/${slug}`);
}

export function listAdminVideos(token: string): Promise<Video[]> {
  return request<Video[]>("/admin/videos", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}

export function getAdminVideo(token: string, id: string): Promise<Video> {
  return request<Video>(`/admin/videos/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}

export function createAdminVideo(
  token: string,
  payload: {
    title: string;
    description?: string | null;
    series?: string;
    duration_label?: string;
    slug?: string | null;
  }
): Promise<Video> {
  return request<Video>("/admin/videos", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
}

export function updateAdminVideo(
  token: string,
  id: string,
  payload: { title?: string; description?: string | null; series?: string; duration_label?: string }
): Promise<Video> {
  return request<Video>(`/admin/videos/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
}

export function publishVideo(token: string, id: string, sourceUrl: string): Promise<Video> {
  return request<Video>(`/admin/videos/${id}/publish`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ source_url: sourceUrl })
  });
}

export function unpublishVideo(token: string, id: string): Promise<Video> {
  return request<Video>(`/admin/videos/${id}/unpublish`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}

export function deleteVideo(token: string, id: string): Promise<void> {
  return request<void>(`/admin/videos/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}
