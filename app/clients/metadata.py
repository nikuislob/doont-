from __future__ import annotations

from typing import Any

import httpx

from app.cache import TTLCache
from app.clients.http import UpstreamError, get_json
from app.config import settings

_cache: TTLCache[dict[str, Any]] = TTLCache()


class MetadataClient:
    def __init__(self, http: httpx.AsyncClient) -> None:
        self.http = http

    async def _lookup(self, kind: str, value: str) -> dict[str, Any]:
        key = f"{kind}:{value.lower()}"
        cached = _cache.get(key)
        if cached is not None:
            return cached
        url = f"{settings.adsbdb_base}/{kind}/{value}"
        try:
            payload = await get_json(self.http, url, source="adsbdb")
        except UpstreamError as exc:
            if exc.status_code == 502:
                return {"found": False, "source": "adsbdb", kind: None}
            raise
        response = payload.get("response") if isinstance(payload, dict) else None
        data = {
            "found": bool(response),
            "source": "adsbdb",
            "kind": kind,
            "query": value,
            "data": response,
        }
        _cache.set(key, data, settings.metadata_cache_ttl)
        return data

    async def aircraft(self, hex_or_reg: str) -> dict[str, Any]:
        return await self._lookup("aircraft", hex_or_reg.strip())

    async def route(self, callsign: str) -> dict[str, Any]:
        return await self._lookup("callsign", callsign.strip().upper().replace(" ", ""))
