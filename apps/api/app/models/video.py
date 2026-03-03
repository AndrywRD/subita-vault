from datetime import UTC, datetime
from enum import Enum
from uuid import UUID, uuid4

from sqlalchemy import BIGINT, Enum as SqlEnum, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class VideoStatus(str, Enum):
    DRAFT = "draft"
    UPLOADING = "uploading"
    PUBLISHED = "published"
    FAILED = "failed"


class VideoVisibility(str, Enum):
    PUBLIC = "public"


class Video(Base):
    __tablename__ = "videos"

    id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    series: Mapped[str] = mapped_column(String(50), nullable=False, default="processos")
    duration_label: Mapped[str] = mapped_column(String(8), nullable=False, default="00:00")
    slug: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    status: Mapped[VideoStatus] = mapped_column(
        SqlEnum(VideoStatus, name="video_status"),
        nullable=False,
        default=VideoStatus.DRAFT,
    )
    visibility: Mapped[VideoVisibility] = mapped_column(
        SqlEnum(VideoVisibility, name="video_visibility"),
        nullable=False,
        default=VideoVisibility.PUBLIC,
    )
    storage_key: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    public_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    content_type: Mapped[str] = mapped_column(String(100), nullable=False, default="video/mp4")
    size_bytes: Mapped[int] = mapped_column(BIGINT, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(default=lambda: datetime.now(UTC), nullable=False)
    published_at: Mapped[datetime | None] = mapped_column(nullable=True)
    deleted_at: Mapped[datetime | None] = mapped_column(nullable=True)
