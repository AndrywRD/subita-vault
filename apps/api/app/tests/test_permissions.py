def _token_for(client, email: str, password: str) -> str:
    response = client.post("/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200
    return response.json()["access_token"]


def test_admin_routes_require_jwt(client):
    response = client.get("/admin/videos")
    assert response.status_code == 401


def test_non_admin_cannot_access_admin_routes(client, admin_user, viewer_user):
    token = _token_for(client, "viewer@example.com", "viewer123")

    response = client.get(
        "/admin/videos",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403
