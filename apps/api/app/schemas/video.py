from datetime import datetime
import re
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.models.video import VideoStatus, VideoVisibility

VIDEO_SERIES_VALUES = {
    "bastidores",
    "curtas",
    "ensaios",
    "experimentos",
    "processos",
}
DURATION_LABEL_PATTERN = re.compile(r"^(?:\d{2}:\d{2}|\d{2}:\d{2}:\d{2})$")


class VideoCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    series: str = Field(default="processos", min_length=3, max_length=50)
    duration_label: str = Field(default="00:00", min_length=5, max_length=8)
    slug: str | None = None

    @field_validator("series")
    @classmethod
    def validate_series(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in VIDEO_SERIES_VALUES:
            raise ValueError(f"series must be one of: {', '.join(sorted(VIDEO_SERIES_VALUES))}")
        return normalized

    @field_validator("duration_label")
    @classmethod
    def validate_duration_label(cls, value: str) -> str:
        normalized = value.strip()
        if not DURATION_LABEL_PATTERN.fullmatch(normalized):
            raise ValueError("duration_label must be mm:ss or hh:mm:ss")
        return normalized


class VideoUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    series: str | None = Field(default=None, min_length=3, max_length=50)
    duration_label: str | None = Field(default=None, min_length=5, max_length=8)

    @field_validator("series")
    @classmethod
    def validate_optional_series(cls, value: str | None) -> str | None:
        if value is None:
            return None
        normalized = value.strip().lower()
        if normalized not in VIDEO_SERIES_VALUES:
            raise ValueError(f"series must be one of: {', '.join(sorted(VIDEO_SERIES_VALUES))}")
        return normalized

    @field_validator("duration_label")
    @classmethod
    def validate_optional_duration_label(cls, value: str | None) -> str | None:
        if value is None:
            return None
        normalized = value.strip()
        if not DURATION_LABEL_PATTERN.fullmatch(normalized):
            raise ValueError("duration_label must be mm:ss or hh:mm:ss")
        return normalized


class VideoPublishPayload(BaseModel):
    source_url: str = Field(min_length=10, max_length=1000)


class VideoResponse(BaseModel):
    id: UUID
    title: str
    description: str | None
    series: str
    duration_label: str
    slug: str
    status: VideoStatus
    visibility: VideoVisibility
    storage_key: str
    public_url: str | None
    content_type: str
    size_bytes: int
    created_at: datetime
    published_at: datetime | None

    model_config = {"from_attributes": True}
