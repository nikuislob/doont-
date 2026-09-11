from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app import __version__
from app.clients.http import UpstreamError, build_client
from app.config import settings
from app.models import SourceInfo
from app.routers.aircraft import router as aircraft_router
from app.routers.airports import router as airports_router
from app.routers.flights import router as flights_router
from app.routers.weather import router as weather_router

STATIC_DIR = Path(__file__).resolve().parents[1] / "static"

SOURCES = [
    SourceInfo(
        id="adsb.fi",
        name="adsb.fi Open Data API",
        github="https://github.com/adsbfi/opendata",
        homepage="https://adsb.fi",
        usage="Live ADS-B positions (primary). Personal / non-commercial. No API key.",
    ),
    SourceInfo(
        id="adsb.lol",
        name="adsb.lol public API",
        github="https://github.com/adsblol",
        homepage="https://adsb.lol",
        usage="Live ADS-B fallback. No API key.",
    ),
    SourceInfo(
        id="adsbdb",
        name="adsbdb aircraft & route database",
        github="https://github.com/adsbdb",
        homepage="https://www.adsbdb.com",
        usage="Aircraft photos, owners, and callsign origin/destination. No API key.",
    ),
    SourceInfo(
        id="ourairports",
        name="OurAirports",
        github="https://github.com/davidmegginson/ourairports-data",
        homepage="https://ourairports.com",
        usage="Airport directory bundled from the public CSV dump. No API key.",
    ),
    SourceInfo(
        id="aviationweather",
        name="NOAA Aviation Weather Center",
        github="https://github.com/api-evangelist/aviationweather",
        homepage="https://aviationweather.gov/data/api/",
        usage="METAR and TAF. No API key.",
    ),
    SourceInfo(
        id="opensky",
        name="OpenSky Network API",
        github="https://github.com/openskynetwork/opensky-api",
        homepage="https://opensky-network.org",
        usage="Optional live states. Anonymous access; cloud IPs are often blocked.",
    ),
]


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    app.state.http = build_client()
    try:
        yield
    finally:
        await app.state.http.aclose()


app = FastAPI(
    title=settings.app_name,
    version=__version__,
    description=(
        "A fully free flight API. Live traffic comes from adsb.fi (GitHub: adsbfi/opendata) "
        "with an adsb.lol fallback. Aircraft metadata is from adsbdb, airports from OurAirports, "
        "and weather from NOAA Aviation Weather. No paid keys."
    ),
    lifespan=lifespan,
)

app.include_router(flights_router)
app.include_router(aircraft_router)
app.include_router(airports_router)
app.include_router(weather_router)


@app.exception_handler(UpstreamError)
async def upstream_handler(_request: Request, exc: UpstreamError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message, "source": exc.source})


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "version": __version__}


@app.get("/api/sources", response_model=list[SourceInfo], tags=["meta"])
async def sources() -> list[SourceInfo]:
    return SOURCES


if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

    @app.get("/", include_in_schema=False)
    async def index() -> FileResponse:
        return FileResponse(STATIC_DIR / "index.html")
