from __future__ import annotations

import asyncio
import time
from typing import Any

import httpx

from app.config import settings


class UpstreamError(Exception):
    def __init__(self, source: str, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.source = source
        self.message = message
        self.status_code = status_code


class RateGate:
    """Serialize calls so public ADS-B endpoints stay near 1 request/second."""

    def __init__(self, min_interval: float) -> None:
        self.min_interval = min_interval
        self._lock = asyncio.Lock()
        self._last = 0.0

    async def wait(self) -> None:
        async with self._lock:
            delay = self.min_interval - (time.monotonic() - self._last)
            if delay > 0:
                await asyncio.sleep(delay)
            self._last = time.monotonic()


def build_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(
        timeout=httpx.Timeout(settings.request_timeout),
        headers={
            "User-Agent": settings.user_agent,
            "Accept": "application/json",
        },
        follow_redirects=True,
    )


async def get_json(
    client: httpx.AsyncClient,
    url: str,
    *,
    source: str,
    params: dict[str, Any] | None = None,
) -> Any:
    try:
        response = await client.get(url, params=params)
    except httpx.TimeoutException as exc:
        raise UpstreamError(source, f"{source} timed out") from exc
    except httpx.HTTPError as exc:
        raise UpstreamError(source, f"{source} is unreachable") from exc

    if response.status_code == 429:
        raise UpstreamError(source, f"{source} rate-limited the request", 429)
    if response.status_code >= 400:
        raise UpstreamError(
            source,
            f"{source} returned HTTP {response.status_code}",
            502,
        )
    if not response.content:
        return {}
    try:
        return response.json()
    except ValueError as exc:
        raise UpstreamError(source, f"{source} returned invalid JSON") from exc
