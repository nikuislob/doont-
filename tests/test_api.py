from typing import Any

from fastapi.testclient import TestClient

from app.main import app
from app.models import Aircraft, FlightList, WeatherReport


def _sample_flight() -> Aircraft:
    return Aircraft(
        icao24="a38127",
        callsign="N325CT",
        registration="N325CT",
        aircraft_type="GLF5",
        latitude=40.77,
        longitude=-73.88,
        altitude_ft=12000,
        on_ground=False,
        ground_speed_kts=320,
        track_deg=90,
        source="adsb.fi",
    )


class FakeAdsb:
    async def nearby(self, lat: float, lon: float, radius_nm: int) -> FlightList:
        assert -90 <= lat <= 90
        return FlightList(count=1, source="adsb.fi", aircraft=[_sample_flight()])

    async def by_hex(self, hex_code: str) -> FlightList:
        return FlightList(count=1, source="adsb.fi", aircraft=[_sample_flight()])

    async def by_callsign(self, callsign: str) -> FlightList:
        return FlightList(count=0, source="adsb.fi", aircraft=[])

    async def military(self) -> FlightList:
        return FlightList(count=1, source="adsb.fi", aircraft=[_sample_flight()])


class FakeWeather:
    def __init__(self, _http: Any = None) -> None:
        pass

    async def metar(self, icao: str) -> WeatherReport:
        return WeatherReport(icao=icao.upper(), kind="METAR", raw=f"METAR {icao.upper()} 0100Z")


def test_health_and_sources() -> None:
    with TestClient(app) as client:
        health = client.get("/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"
        sources = client.get("/api/sources")
        assert sources.status_code == 200
        ids = {item["id"] for item in sources.json()}
        assert "adsb.fi" in ids
        assert "ourairports" in ids


def test_airport_lookup() -> None:
    with TestClient(app) as client:
        response = client.get("/api/airports/JFK")
        assert response.status_code == 200
        assert response.json()["icao"] == "KJFK"


def test_flights_nearby(monkeypatch: Any) -> None:
    monkeypatch.setattr("app.routers.flights.AdsbClient", lambda _http: FakeAdsb())
    with TestClient(app) as client:
        response = client.get("/api/flights/nearby", params={"lat": 40.64, "lon": -73.78, "radius_nm": 20})
        assert response.status_code == 200
        body = response.json()
        assert body["count"] == 1
        assert body["aircraft"][0]["icao24"] == "a38127"


def test_missing_callsign(monkeypatch: Any) -> None:
    monkeypatch.setattr("app.routers.flights.AdsbClient", lambda _http: FakeAdsb())
    with TestClient(app) as client:
        response = client.get("/api/flights/callsign/NOPE99")
        assert response.status_code == 404


def test_airport_board(monkeypatch: Any) -> None:
    monkeypatch.setattr("app.routers.airports.AdsbClient", lambda _http: FakeAdsb())
    monkeypatch.setattr("app.routers.airports.WeatherClient", FakeWeather)
    with TestClient(app) as client:
        response = client.get("/api/airports/JFK/board")
        assert response.status_code == 200
        body = response.json()
        assert body["airport"]["iata"] == "JFK"
        assert body["weather"]["kind"] == "METAR"
        assert body["flights"]["count"] == 1
