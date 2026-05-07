import os
import pathlib
import pytest
import requests

# Load REACT_APP_BACKEND_URL from /app/frontend/.env (per env conventions)
FRONTEND_ENV = pathlib.Path("/app/frontend/.env")
BACKEND_ENV = pathlib.Path("/app/backend/.env")


def _parse_env(path: pathlib.Path) -> dict:
    out = {}
    if not path.exists():
        return out
    for line in path.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        out[k.strip()] = v.strip()
    return out


_frontend_env = _parse_env(FRONTEND_ENV)
_backend_env = _parse_env(BACKEND_ENV)

BASE_URL = (
    os.environ.get("REACT_APP_BACKEND_URL")
    or _frontend_env.get("REACT_APP_BACKEND_URL")
).rstrip("/")
JWT_SECRET = os.environ.get("JWT_SECRET") or _backend_env.get("JWT_SECRET")


@pytest.fixture(scope="session")
def base_url():
    return BASE_URL


@pytest.fixture(scope="session")
def jwt_secret():
    return JWT_SECRET


@pytest.fixture
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s
