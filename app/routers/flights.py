from fastapi import APIRouter, HTTPException, Query, Request

from app.clients.adsb import AdsbClient
from app.models import Aircraft, FlightList

router = APIRouter(prefix="/api/flights", tags=["flights"])


def _adsb(request: Request) -> AdsbClient:
    return AdsbClient(request.app.state.http)


def _one_or_404(result: FlightList, label: str) -> FlightList:
    if result.count == 0:
        raise HTTPException(status_code=404, detail=f"No live aircraft found for {label}")
    return result


@router.get("/nearby", response_model=FlightList)
async def nearby_flights(
    request: Request,
    lat: float = Query(..., ge=-90, le=90, description="Latitude"),
    lon: float = Query(..., ge=-180, le=180, description="Longitude"),
    radius_nm: int = Query(25, ge=1, le=250, description="Search radius in nautical miles"),
) -> FlightList:
    return await _adsb(request).nearby(lat, lon, radius_nm)


@router.get("/hex/{hex_code}", response_model=FlightList)
async def flight_by_hex(request: Request, hex_code: str) -> FlightList:
    return _one_or_404(await _adsb(request).by_hex(hex_code), hex_code)


@router.get("/callsign/{callsign}", response_model=FlightList)
async def flight_by_callsign(request: Request, callsign: str) -> FlightList:
    return _one_or_404(await _adsb(request).by_callsign(callsign), callsign)


@router.get("/registration/{registration}", response_model=FlightList)
async def flight_by_registration(request: Request, registration: str) -> FlightList:
    return _one_or_404(await _adsb(request).by_registration(registration), registration)


@router.get("/squawk/{squawk}", response_model=FlightList)
async def flight_by_squawk(request: Request, squawk: str) -> FlightList:
    return _one_or_404(await _adsb(request).by_squawk(squawk), squawk)


@router.get("/military", response_model=FlightList)
async def military_flights(request: Request) -> FlightList:
    return await _adsb(request).military()


@router.get("/{icao24}", response_model=Aircraft, include_in_schema=False)
async def flight_alias(request: Request, icao24: str) -> Aircraft:
    result = _one_or_404(await _adsb(request).by_hex(icao24), icao24)
    return result.aircraft[0]
