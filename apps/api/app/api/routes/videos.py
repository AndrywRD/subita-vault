from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.video import Video, VideoStatus
from app.schemas.video import VideoResponse

router = APIRouter()


@router.get("", response_model=list[VideoResponse])
def list_published_videos(
    response: Response,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=12, ge=1, le=50),
    db: Session = Depends(get_db),
) -> list[Video]:
    filters = (Video.status == VideoStatus.PUBLISHED, Video.deleted_at.is_(None))
    offset = (page - 1) * limit
    total_query = select(func.count()).select_from(Video).where(*filters)
    total = db.scalar(total_query) or 0

    response.headers["x-total-count"] = str(total)
    response.headers["x-page"] = str(page)
    response.headers["x-limit"] = str(limit)

    query = (
        select(Video)
        .where(*filters)
        .order_by(desc(Video.published_at), desc(Video.created_at))
        .offset(offset)
        .limit(limit)
    )
    return list(db.scalars(query).all())


@router.get("/{slug}", response_model=VideoResponse)
def get_published_video(slug: str, db: Session = Depends(get_db)) -> Video:
    query = select(Video).where(
        Video.slug == slug,
        Video.status == VideoStatus.PUBLISHED,
        Video.deleted_at.is_(None),
    )
    video = db.scalar(query)
    if video is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Video not found")

    return video
