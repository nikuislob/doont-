from typing import Any

from fastapi import APIRouter, HTTPException, Query, Request

from app.clients.adsb import AdsbClient
from app.clients.airports import airport_index
from app.clients.weather import WeatherClient
from app.models import Airport, AirportList

router = APIRouter(prefix="/api/airports", tags=["airports"])


@router.get("/search", response_model=AirportList)
async def search_airports(
    q: str = Query(..., min_length=2, description="ICAO, IATA, city, or name"),
    limit: int = Query(15, ge=1, le=50),
) -> AirportList:
    return airport_index.search(q, limit)


@router.get("/nearby", response_model=AirportList)
async def nearby_airports(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    limit: int = Query(8, ge=1, le=25),
) -> AirportList:
    return airport_index.nearby(lat, lon, limit)


@router.get("/{code}", response_model=Airport)
async def get_airport(code: str) -> Airport:
    airport = airport_index.get(code)
    if not airport:
        raise HTTPException(status_code=404, detail=f"Airport {code} not found")
    return airport


@router.get("/{code}/board")
async def airport_board(request: Request, code: str, radius_nm: int = Query(30, ge=5, le=100)) -> dict[str, Any]:
    airport = airport_index.get(code)
    if not airport:
        raise HTTPException(status_code=404, detail=f"Airport {code} not found")
    adsb = AdsbClient(request.app.state.http)
    weather = WeatherClient(request.app.state.http)
    flights = await adsb.nearby(airport.lat, airport.lon, radius_nm)
    try:
        metar = await weather.metar(airport.icao)
        metar_data: dict[str, Any] | None = metar.model_dump()
    except Exception:
        metar_data = None
    return {
        "airport": airport.model_dump(),
        "weather": metar_data,
        "flights": flights.model_dump(),
    }
