export type VideoStatus = "draft" | "uploading" | "published" | "failed";
export type VideoVisibility = "public";

export interface Video {
  id: string;
  title: string;
  description: string | null;
  series: string;
  duration_label: string;
  slug: string;
  status: VideoStatus;
  visibility: VideoVisibility;
  public_url: string | null;
  created_at: string;
  published_at: string | null;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}
