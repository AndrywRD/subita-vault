from dataclasses import dataclass

import boto3
from botocore.client import BaseClient
from botocore.exceptions import ClientError

from app.core.config import get_settings


@dataclass
class StorageService:
    client: BaseClient | None
    bucket: str | None
    public_base_url: str | None
    enabled: bool

    @classmethod
    def from_settings(cls) -> "StorageService":
        settings = get_settings()
        required = [
            settings.R2_ENDPOINT_URL,
            settings.R2_ACCESS_KEY,
            settings.R2_SECRET_KEY,
            settings.R2_BUCKET,
        ]
        if not all(required):
            return cls(
                client=None,
                bucket=settings.R2_BUCKET,
                public_base_url=settings.R2_PUBLIC_BASE_URL,
                enabled=False,
            )

        client = boto3.client(
            "s3",
            endpoint_url=settings.R2_ENDPOINT_URL,
            aws_access_key_id=settings.R2_ACCESS_KEY,
            aws_secret_access_key=settings.R2_SECRET_KEY,
            region_name=settings.R2_REGION,
        )
        return cls(
            client=client,
            bucket=settings.R2_BUCKET,
            public_base_url=settings.R2_PUBLIC_BASE_URL,
            enabled=True,
        )

    def generate_upload_url(self, storage_key: str, content_type: str, expires_seconds: int = 3600) -> str:
        if not self.enabled or self.client is None or self.bucket is None:
            raise RuntimeError("R2 storage is not configured")

        return self.client.generate_presigned_url(
            "put_object",
            Params={
                "Bucket": self.bucket,
                "Key": storage_key,
                "ContentType": content_type,
            },
            ExpiresIn=expires_seconds,
        )

    def object_exists(self, storage_key: str) -> bool:
        if not self.enabled or self.client is None or self.bucket is None:
            return True

        try:
            self.client.head_object(Bucket=self.bucket, Key=storage_key)
            return True
        except ClientError:
            return False

    def build_public_url(self, storage_key: str) -> str | None:
        if self.public_base_url:
            return f"{self.public_base_url.rstrip('/')}/{storage_key.lstrip('/')}"
        return None


def get_storage_service() -> StorageService:
    return StorageService.from_settings()
