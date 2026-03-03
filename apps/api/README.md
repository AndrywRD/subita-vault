# SUBITA Vault API

FastAPI backend for authentication, video catalog, admin publishing by YouTube/Vimeo link, and public feed.

## Run

1. Copy `.env.example` to `.env` and configure values.
2. Install dependencies:

```bash
pip install -e .[dev]
```

3. Start the API:

```bash
uvicorn app.main:app --reload --port 8000
```

## Tests

```bash
pytest
```

## Migrations

```bash
alembic upgrade head
```
