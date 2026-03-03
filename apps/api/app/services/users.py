from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models.user import User


def ensure_admin_user(db: Session, email: str, password: str) -> None:
    existing = db.scalar(select(User).where(User.email == email))
    if existing:
        return

    user = User(
        email=email,
        password_hash=get_password_hash(password),
        role="admin",
        created_at=datetime.now(UTC),
    )
    db.add(user)
    db.commit()
