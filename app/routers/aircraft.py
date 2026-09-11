from typing import Any

from fastapi import APIRouter, Request

from app.clients.metadata import MetadataClient

router = APIRouter(prefix="/api", tags=["aircraft"])


@router.get("/aircraft/{hex_or_reg}")
async def aircraft_metadata(request: Request, hex_or_reg: str) -> dict[str, Any]:
    client = MetadataClient(request.app.state.http)
    return await client.aircraft(hex_or_reg)


@router.get("/routes/{callsign}")
async def flight_route(request: Request, callsign: str) -> dict[str, Any]:
    client = MetadataClient(request.app.state.http)
    return await client.route(callsign)
