from __future__ import annotations

from typing import Any

import httpx

from app.cache import TTLCache
from app.clients.http import get_json
from app.config import settings
from app.models import WeatherReport

_cache: TTLCache[list[WeatherReport]] = TTLCache()


def _first(rows: Any) -> dict[str, Any] | None:
    if isinstance(rows, list) and rows:
        item = rows[0]
        return item if isinstance(item, dict) else None
    if isinstance(rows, dict):
        return rows
    return None


class WeatherClient:
    def __init__(self, http: httpx.AsyncClient) -> None:
        self.http = http

    async def _fetch(self, product: str, icao: str) -> list[dict[str, Any]]:
        code = icao.strip().upper()
        payload = await get_json(
            self.http,
            f"{settings.weather_base}/{product}",
            source="aviationweather.gov",
            params={"ids": code, "format": "json"},
        )
        if isinstance(payload, list):
            return [row for row in payload if isinstance(row, dict)]
        if isinstance(payload, dict):
            return [payload]
        return []

    async def metar(self, icao: str) -> WeatherReport:
        code = icao.strip().upper()
        cache_key = f"metar:{code}"
        cached = _cache.get(cache_key)
        if cached:
            return cached[0]
        rows = await self._fetch("metar", code)
        row = _first(rows) or {}
        report = WeatherReport(
            icao=code,
            kind="METAR",
            raw=row.get("rawOb"),
            observed_at=row.get("reportTime") or row.get("receiptTime"),
            decoded={
                "name": row.get("name"),
                "temp_c": row.get("temp"),
                "dewpoint_c": row.get("dewp"),
                "wind_dir_deg": row.get("wdir"),
                "wind_speed_kt": row.get("wspd"),
                "visibility": row.get("visib"),
                "altimeter_hpa": row.get("altim"),
                "clouds": row.get("clouds"),
                "cover": row.get("cover"),
                "lat": row.get("lat"),
                "lon": row.get("lon"),
            },
        )
        _cache.set(cache_key, [report], settings.weather_cache_ttl)
        return report

    async def taf(self, icao: str) -> WeatherReport:
        code = icao.strip().upper()
        cache_key = f"taf:{code}"
        cached = _cache.get(cache_key)
        if cached:
            return cached[0]
        rows = await self._fetch("taf", code)
        row = _first(rows) or {}
        report = WeatherReport(
            icao=code,
            kind="TAF",
            raw=row.get("rawTAF"),
            observed_at=row.get("issueTime") or row.get("bulletinTime"),
            decoded={
                "name": row.get("name"),
                "lat": row.get("lat"),
                "lon": row.get("lon"),
                "forecasts": row.get("fcsts"),
            },
        )
        _cache.set(cache_key, [report], settings.weather_cache_ttl)
        return report

    async def airport_details(self, icao: str) -> dict[str, Any] | None:
        code = icao.strip().upper()
        rows = await self._fetch("airport", code)
        return _first(rows)
