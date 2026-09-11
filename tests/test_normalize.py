from app.geo import haversine_nm
from app.normalize import normalize_adsb, normalize_list


def test_haversine_jfk_lga() -> None:
    distance = haversine_nm(40.6413, -73.7781, 40.7769, -73.8740)
    assert 8 < distance < 12


def test_normalize_airborne() -> None:
    aircraft = normalize_adsb(
        {
            "hex": "A38127",
            "flight": "N325CT  ",
            "r": "N325CT",
            "t": "GLF5",
            "lat": 40.77,
            "lon": -73.88,
            "alt_baro": 32000,
            "gs": 430.2,
            "track": 247.5,
            "baro_rate": 64,
            "squawk": "3642",
            "emergency": "none",
            "dst": 9.4,
        },
        "adsb.fi",
    )
    assert aircraft is not None
    assert aircraft.icao24 == "a38127"
    assert aircraft.callsign == "N325CT"
    assert aircraft.on_ground is False
    assert aircraft.altitude_ft == 32000
    assert aircraft.emergency is None
    assert aircraft.source == "adsb.fi"


def test_normalize_ground() -> None:
    aircraft = normalize_adsb({"hex": "abc123", "alt_baro": "ground", "lat": 1, "lon": 2}, "adsb.lol")
    assert aircraft is not None
    assert aircraft.on_ground is True
    assert aircraft.altitude_ft is None


def test_normalize_list_skips_bad_rows() -> None:
    result = normalize_list({"ac": [{"hex": "aa"}, "nope", {}]}, "adsb.fi")
    assert len(result) == 1
    assert result[0].icao24 == "aa"
