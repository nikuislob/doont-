from __future__ import annotations

from typing import Any

from app.models import Aircraft


def _int_or_none(value: Any) -> int | None:
    if value in (None, "", "ground"):
        return None
    try:
        return int(round(float(value)))
    except (TypeError, ValueError):
        return None


def _float_or_none(value: Any) -> float | None:
    if value in (None, ""):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _clean_text(value: Any) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return text or None


def normalize_adsb(raw: dict[str, Any], source: str) -> Aircraft | None:
    hex_code = _clean_text(raw.get("hex") or raw.get("icao"))
    if not hex_code:
        return None
    alt_raw = raw.get("alt_baro", raw.get("alt_geom"))
    on_ground = alt_raw == "ground" or bool(raw.get("ground"))
    track = raw.get("track", raw.get("true_heading", raw.get("mag_heading")))
    vrate = raw.get("baro_rate", raw.get("geom_rate"))
    emergency = _clean_text(raw.get("emergency"))
    if emergency in ("none", "None"):
        emergency = None
    return Aircraft(
        icao24=hex_code.lower(),
        callsign=_clean_text(raw.get("flight")),
        registration=_clean_text(raw.get("r")),
        aircraft_type=_clean_text(raw.get("t")),
        description=_clean_text(raw.get("desc")),
        operator=_clean_text(raw.get("ownOp") or raw.get("ownop")),
        latitude=_float_or_none(raw.get("lat")),
        longitude=_float_or_none(raw.get("lon")),
        altitude_ft=_int_or_none(alt_raw),
        on_ground=on_ground,
        ground_speed_kts=_float_or_none(raw.get("gs")),
        track_deg=_float_or_none(track),
        vertical_rate_fpm=_int_or_none(vrate),
        squawk=_clean_text(raw.get("squawk")),
        category=_clean_text(raw.get("category")),
        emergency=emergency,
        distance_nm=_float_or_none(raw.get("dst")),
        source=source,
    )


def normalize_list(payload: dict[str, Any] | None, source: str) -> list[Aircraft]:
    if not payload:
        return []
    rows = payload.get("ac") or payload.get("aircraft") or []
    aircraft: list[Aircraft] = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        item = normalize_adsb(row, source)
        if item:
            aircraft.append(item)
    return aircraft
