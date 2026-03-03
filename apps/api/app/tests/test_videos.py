from datetime import UTC, datetime
from uuid import UUID

from app.models.video import Video, VideoStatus


def _admin_token(client) -> str:
    response = client.post(
        "/auth/login",
        json={"email": "admin@example.com", "password": "admin123"},
    )
    assert response.status_code == 200
    return response.json()["access_token"]


def test_create_and_publish_video(client, admin_user, db_session):
    token = _admin_token(client)

    create_response = client.post(
        "/admin/videos",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Bastidores na Paulista",
            "description": "Primeiro episodio",
            "series": "bastidores",
            "duration_label": "02:13",
        },
    )
    assert create_response.status_code == 201
    assert create_response.json()["series"] == "bastidores"
    assert create_response.json()["duration_label"] == "02:13"
    video_id = create_response.json()["id"]

    publish_response = client.post(
        f"/admin/videos/{video_id}/publish",
        headers={"Authorization": f"Bearer {token}"},
        json={"source_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"},
    )
    assert publish_response.status_code == 200
    assert publish_response.json()["status"] == "published"
    assert publish_response.json()["public_url"] == "https://www.youtube.com/watch?v=dQw4w9WgXcQ"


def test_public_list_only_shows_published(client, admin_user, db_session):
    token = _admin_token(client)
    create_response = client.post(
        "/admin/videos",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Video Publicado",
            "description": "Desc",
            "series": "ensaios",
            "duration_label": "12:08",
        },
    )
    assert create_response.status_code == 201
    payload = create_response.json()

    video = db_session.get(Video, UUID(payload["id"]))
    video.status = VideoStatus.PUBLISHED
    video.public_url = "https://vimeo.com/12345678"
    video.published_at = datetime.now(UTC)
    db_session.add(video)
    db_session.commit()

    list_response = client.get("/videos")
    assert list_response.status_code == 200
    assert list_response.headers["x-total-count"] == "1"
    assert list_response.headers["x-page"] == "1"
    assert list_response.headers["x-limit"] == "12"
    items = list_response.json()
    assert len(items) == 1
    assert items[0]["slug"] == payload["slug"]

    detail_response = client.get(f"/videos/{payload['slug']}")
    assert detail_response.status_code == 200
