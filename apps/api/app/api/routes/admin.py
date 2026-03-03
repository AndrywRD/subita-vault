import re
from datetime import UTC, datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.db.session import get_db
from app.models.video import Video, VideoStatus
from app.schemas.video import (
    VideoCreate,
    VideoPublishPayload,
    VideoResponse,
    VideoUpdate,
)
from app.services.slug import slugify, unique_slug

router = APIRouter(dependencies=[Depends(require_admin)])

YOUTUBE_REGEX = re.compile(
    r"^(https?://)?(www\.)?(youtube\.com/(watch\?v=|shorts/)|youtu\.be/)[A-Za-z0-9_-]+.*$",
    re.IGNORECASE,
)
VIMEO_REGEX = re.compile(
    r"^(https?://)?(www\.)?(vimeo\.com/|player\.vimeo\.com/video/)[0-9]+.*$",
    re.IGNORECASE,
)


def validate_source_url(source_url: str) -> str:
    normalized = source_url.strip()
    if YOUTUBE_REGEX.match(normalized) or VIMEO_REGEX.match(normalized):
        if normalized.startswith("http://") or normalized.startswith("https://"):
            return normalized
        return f"https://{normalized}"
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Only YouTube or Vimeo URLs are allowed",
    )


def get_video_or_404(db: Session, video_id: UUID) -> Video:
    video = db.get(Video, video_id)
    if video is None or video.deleted_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Video not found")
    return video


@router.get("", response_model=list[VideoResponse])
def list_admin_videos(db: Session = Depends(get_db)) -> list[Video]:
    query = select(Video).where(Video.deleted_at.is_(None)).order_by(desc(Video.created_at))
    return list(db.scalars(query).all())


@router.get("/{video_id}", response_model=VideoResponse)
def get_admin_video(
    video_id: UUID,
    db: Session = Depends(get_db),
) -> Video:
    return get_video_or_404(db, video_id)


@router.post("", response_model=VideoResponse, status_code=status.HTTP_201_CREATED)
def create_video(
    payload: VideoCreate,
    db: Session = Depends(get_db),
) -> Video:
    slug = slugify(payload.slug) if payload.slug else unique_slug(db, payload.title)
    if payload.slug:
        existing = db.scalar(select(Video).where(Video.slug == slug, Video.deleted_at.is_(None)))
        if existing:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already exists")

    video = Video(
        title=payload.title,
        description=payload.description,
        series=payload.series,
        duration_label=payload.duration_label,
        slug=slug,
        status=VideoStatus.DRAFT,
        storage_key="",
        content_type="external/url",
        size_bytes=0,
        created_at=datetime.now(UTC),
    )
    db.add(video)
    db.commit()
    db.refresh(video)
    return video


@router.patch("/{video_id}", response_model=VideoResponse)
def update_video(
    video_id: UUID,
    payload: VideoUpdate,
    db: Session = Depends(get_db),
) -> Video:
    video = get_video_or_404(db, video_id)
    values = payload.model_dump(exclude_unset=True)

    if "title" in values and values["title"]:
        video.title = values["title"]
        video.slug = unique_slug(db, values["title"], exclude_video_id=str(video.id))

    if "description" in values:
        video.description = values["description"]

    if "series" in values and values["series"] is not None:
        video.series = values["series"]

    if "duration_label" in values and values["duration_label"] is not None:
        video.duration_label = values["duration_label"]

    db.add(video)
    db.commit()
    db.refresh(video)
    return video


@router.post("/{video_id}/publish", response_model=VideoResponse)
def publish_video(
    video_id: UUID,
    payload: VideoPublishPayload,
    db: Session = Depends(get_db),
) -> Video:
    video = get_video_or_404(db, video_id)
    source_url = validate_source_url(payload.source_url)

    video.status = VideoStatus.PUBLISHED
    video.published_at = datetime.now(UTC)
    video.public_url = source_url

    db.add(video)
    db.commit()
    db.refresh(video)
    return video


@router.post("/{video_id}/unpublish", response_model=VideoResponse)
def unpublish_video(
    video_id: UUID,
    db: Session = Depends(get_db),
) -> Video:
    video = get_video_or_404(db, video_id)
    video.status = VideoStatus.DRAFT
    video.published_at = None

    db.add(video)
    db.commit()
    db.refresh(video)
    return video


@router.delete("/{video_id}", status_code=status.HTTP_204_NO_CONTENT)
def soft_delete_video(
    video_id: UUID,
    db: Session = Depends(get_db),
) -> Response:
    video = get_video_or_404(db, video_id)
    video.deleted_at = datetime.now(UTC)
    video.status = VideoStatus.DRAFT
    video.published_at = None

    db.add(video)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
