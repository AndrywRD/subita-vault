import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.video import Video

SLUG_INVALID_CHARS = re.compile(r"[^a-z0-9-]+")
DUPLICATE_DASH = re.compile(r"-{2,}")


def slugify(value: str) -> str:
    lowered = value.lower().strip().replace(" ", "-")
    cleaned = SLUG_INVALID_CHARS.sub("-", lowered)
    normalized = DUPLICATE_DASH.sub("-", cleaned).strip("-")
    return normalized or "video"


def unique_slug(db: Session, title: str, exclude_video_id: str | None = None) -> str:
    base_slug = slugify(title)
    candidate = base_slug
    index = 1

    while True:
        query = select(Video).where(Video.slug == candidate)
        existing = db.scalar(query)
        if existing is None or str(existing.id) == exclude_video_id:
            return candidate

        index += 1
        candidate = f"{base_slug}-{index}"
