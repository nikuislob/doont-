from __future__ import annotations

from typing import Any

import httpx

from app.cache import TTLCache
from app.clients.http import RateGate, UpstreamError, get_json
from app.config import settings
from app.models import Aircraft, FlightList
from app.normalize import normalize_list

_cache: TTLCache[FlightList] = TTLCache()
_gate = RateGate(settings.adsb_min_interval)


def _list(payload: dict[str, Any] | None, source: str) -> FlightList:
    aircraft = normalize_list(payload if isinstance(payload, dict) else None, source)
    return FlightList(count=len(aircraft), source=source, aircraft=aircraft)


class AdsbClient:
    def __init__(self, http: httpx.AsyncClient) -> None:
        self.http = http

    async def _get_primary(self, path: str) -> FlightList:
        await _gate.wait()
        url = f"{settings.adsb_fi_base}{path}"
        payload = await get_json(self.http, url, source="adsb.fi")
        return _list(payload, "adsb.fi")

    async def _get_fallback(self, path: str) -> FlightList:
        url = f"{settings.adsb_lol_base}{path}"
        payload = await get_json(self.http, url, source="adsb.lol")
        return _list(payload, "adsb.lol")

    async def fetch(
        self,
        path: str,
        *,
        cache_key: str | None = None,
        fallback_path: str | None = None,
    ) -> FlightList:
        if cache_key:
            cached = _cache.get(cache_key)
            if cached is not None:
                return cached
        try:
            result = await self._get_primary(path)
        except UpstreamError:
            result = await self._get_fallback(fallback_path or path)
        if cache_key:
            _cache.set(cache_key, result, settings.nearby_cache_ttl)
        return result

    async def nearby(self, lat: float, lon: float, radius_nm: int) -> FlightList:
        radius = max(1, min(radius_nm, settings.max_nearby_radius_nm))
        key = f"near:{round(lat, 3)}:{round(lon, 3)}:{radius}"
        path = f"/v3/lat/{lat}/lon/{lon}/dist/{radius}"
        fallback = f"/v2/lat/{lat}/lon/{lon}/dist/{radius}"
        return await self.fetch(path, cache_key=key, fallback_path=fallback)

    async def by_hex(self, hex_code: str) -> FlightList:
        code = hex_code.strip().lower()
        return await self.fetch(f"/v2/hex/{code}", cache_key=f"hex:{code}")

    async def by_callsign(self, callsign: str) -> FlightList:
        code = callsign.strip().upper().replace(" ", "")
        return await self.fetch(f"/v2/callsign/{code}", cache_key=f"cs:{code}")

    async def by_registration(self, registration: str) -> FlightList:
        code = registration.strip().upper().replace(" ", "")
        return await self.fetch(f"/v2/registration/{code}", cache_key=f"reg:{code}")

    async def by_squawk(self, squawk: str) -> FlightList:
        code = squawk.strip()
        return await self.fetch(f"/v2/sqk/{code}", cache_key=f"sqk:{code}")

    async def military(self) -> FlightList:
        return await self.fetch("/v2/mil", cache_key="mil")


def get_adsb(http: httpx.AsyncClient) -> AdsbClient:
    return AdsbClient(http)
