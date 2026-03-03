from app.core.config import get_settings
from app.db.session import SessionLocal
from app.services.users import ensure_admin_user


def main() -> None:
    settings = get_settings()
    with SessionLocal() as db:
        ensure_admin_user(db, settings.ADMIN_EMAIL, settings.ADMIN_PASSWORD)
    print(f"Admin ensured: {settings.ADMIN_EMAIL}")


if __name__ == "__main__":
    main()
