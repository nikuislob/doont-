from fastapi import APIRouter, Request

from app.clients.weather import WeatherClient
from app.models import WeatherReport

router = APIRouter(prefix="/api/weather", tags=["weather"])


@router.get("/metar/{icao}", response_model=WeatherReport)
async def metar(request: Request, icao: str) -> WeatherReport:
    return await WeatherClient(request.app.state.http).metar(icao)


@router.get("/taf/{icao}", response_model=WeatherReport)
async def taf(request: Request, icao: str) -> WeatherReport:
    return await WeatherClient(request.app.state.http).taf(icao)
