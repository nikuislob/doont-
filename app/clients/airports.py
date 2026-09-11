from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from app.geo import haversine_nm
from app.models import Airport, AirportList

DATA_PATH = Path(__file__).resolve().parents[2] / "data" / "airports.json"


@lru_cache(maxsize=1)
def load_airports() -> list[Airport]:
    raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    return [Airport.model_validate(row) for row in raw]


def _matches(airport: Airport, query: str) -> bool:
    q = query.lower()
    haystacks = [
        airport.icao,
        airport.iata or "",
        airport.name,
        airport.city or "",
        airport.country or "",
    ]
    return any(q in (value or "").lower() for value in haystacks)


class AirportIndex:
    def __init__(self) -> None:
        self.airports = load_airports()
        self.by_code: dict[str, Airport] = {}
        for airport in self.airports:
            self.by_code[airport.icao.upper()] = airport
            if airport.iata:
                self.by_code[airport.iata.upper()] = airport

    def get(self, code: str) -> Airport | None:
        return self.by_code.get(code.strip().upper())

    def search(self, query: str, limit: int = 20) -> AirportList:
        q = query.strip()
        if not q:
            return AirportList(count=0, airports=[])
        matches = [airport for airport in self.airports if _matches(airport, q)]
        large_first = sorted(matches, key=lambda a: (0 if a.type == "large_airport" else 1, a.name))
        items = large_first[: max(1, min(limit, 50))]
        return AirportList(count=len(items), airports=items)

    def nearby(self, lat: float, lon: float, limit: int = 10) -> AirportList:
        ranked = []
        for airport in self.airports:
            distance = haversine_nm(lat, lon, airport.lat, airport.lon)
            ranked.append(airport.model_copy(update={"distance_nm": round(distance, 1)}))
        ranked.sort(key=lambda a: a.distance_nm or 0)
        items = ranked[: max(1, min(limit, 25))]
        return AirportList(count=len(items), airports=items)


airport_index = AirportIndex()
