"""add editorial metadata fields to videos

Revision ID: 0002_video_editorial_metadata
Revises: 0001_initial
Create Date: 2026-02-09 20:10:00
"""

from typing import Sequence

from alembic import op
import sqlalchemy as sa

revision: str = "0002_video_editorial_metadata"
down_revision: str | None = "0001_initial"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "videos",
        sa.Column(
            "series",
            sa.String(length=50),
            nullable=False,
            server_default=sa.text("'processos'"),
        ),
    )
    op.add_column(
        "videos",
        sa.Column(
            "duration_label",
            sa.String(length=8),
            nullable=False,
            server_default=sa.text("'00:00'"),
        ),
    )

    op.alter_column("videos", "series", server_default=None)
    op.alter_column("videos", "duration_label", server_default=None)


def downgrade() -> None:
    op.drop_column("videos", "duration_label")
    op.drop_column("videos", "series")

