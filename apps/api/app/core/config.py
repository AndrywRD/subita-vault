import json
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    APP_NAME: str = "SUBITA Vault API"
    ENV: str = "dev"

    DATABASE_URL: str = "postgresql+psycopg://local:local@localhost:5432/subita_vault"

    JWT_SECRET: str = "change-this-secret"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 120

    ADMIN_EMAIL: str = "admin@subita.studio"
    ADMIN_PASSWORD: str = "change-me"

    CORS_ORIGINS: str = "http://localhost:3000"

    R2_ENDPOINT_URL: str | None = None
    R2_ACCESS_KEY: str | None = None
    R2_SECRET_KEY: str | None = None
    R2_BUCKET: str | None = None
    R2_REGION: str = "auto"
    R2_PUBLIC_BASE_URL: str | None = None

    MAX_UPLOAD_SIZE_BYTES: int = 1_073_741_824

    AUTO_CREATE_TABLES: bool = True

    @property
    def cors_origins_list(self) -> list[str]:
        value = self.CORS_ORIGINS.strip()
        if not value:
            return []

        if value.startswith("["):
            try:
                parsed = json.loads(value)
                if isinstance(parsed, list):
                    return [str(origin).strip() for origin in parsed if str(origin).strip()]
            except json.JSONDecodeError:
                pass

        return [origin.strip() for origin in value.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
