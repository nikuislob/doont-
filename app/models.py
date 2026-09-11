from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


class SourceInfo(BaseModel):
    id: str
    name: str
    github: str | None = None
    homepage: str | None = None
    usage: str
    api_key: Literal["none"] = "none"


class Aircraft(BaseModel):
    icao24: str
    callsign: str | None = None
    registration: str | None = None
    aircraft_type: str | None = None
    description: str | None = None
    operator: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    altitude_ft: int | None = None
    on_ground: bool = False
    ground_speed_kts: float | None = None
    track_deg: float | None = None
    vertical_rate_fpm: int | None = None
    squawk: str | None = None
    category: str | None = None
    emergency: str | None = None
    distance_nm: float | None = None
    source: str


class FlightList(BaseModel):
    count: int
    source: str
    aircraft: list[Aircraft]


class Airport(BaseModel):
    icao: str
    iata: str | None = None
    name: str
    city: str | None = None
    country: str | None = None
    type: str | None = None
    lat: float
    lon: float
    elevation_ft: int | None = None
    distance_nm: float | None = None


class AirportList(BaseModel):
    count: int
    airports: list[Airport]


class WeatherReport(BaseModel):
    icao: str
    kind: Literal["METAR", "TAF"]
    raw: str | None = None
    observed_at: str | None = None
    decoded: dict[str, Any] = Field(default_factory=dict)
    source: str = "aviationweather.gov"


class ErrorBody(BaseModel):
    detail: str
