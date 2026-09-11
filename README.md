# Free Flight API

A complete, **free** flight-data system. No paid keys, no commercial aviation APIs.

It wraps public GitHub / open aviation sources into one local REST API and a live map.

## GitHub sources

| Source | GitHub | What you get | Key |
| --- | --- | --- | --- |
| **adsb.fi Open Data** | [adsbfi/opendata](https://github.com/adsbfi/opendata) | Live ADS-B positions, callsign, hex, registration, military traffic | None |
| **adsb.lol** | [adsblol](https://github.com/adsblol) | Live ADS-B fallback if adsb.fi is down | None |
| **OurAirports** | [davidmegginson/ourairports-data](https://github.com/davidmegginson/ourairports-data) | 5,000+ large/medium airports bundled in-repo | None |
| **OpenSky Network** | [openskynetwork/opensky-api](https://github.com/openskynetwork/opensky-api) | Optional live states (cloud IPs are often blocked) | None for anonymous use |
| **NOAA Aviation Weather** | [api-evangelist/aviationweather](https://github.com/api-evangelist/aviationweather) | METAR / TAF | None |
| **adsbdb** | [adsbdb.com](https://www.adsbdb.com) | Aircraft type, owner, photo, origin → destination | None |

Live traffic is for **personal / non-commercial** use. Cite [adsb.fi](https://adsb.fi) if you republish positions.

## Run it

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Or:

```bash
docker compose up --build
```

Then open:

- Map UI: http://127.0.0.1:8000
- Swagger: http://127.0.0.1:8000/docs
- Health: http://127.0.0.1:8000/health

## API

```bash
# Live aircraft around JFK
curl "http://127.0.0.1:8000/api/flights/nearby?lat=40.6413&lon=-73.7781&radius_nm=20"

# Track by Mode-S hex / callsign / tail number
curl http://127.0.0.1:8000/api/flights/hex/a38127
curl http://127.0.0.1:8000/api/flights/callsign/UAL123
curl http://127.0.0.1:8000/api/flights/registration/N325CT

# Airport + live board + weather
curl http://127.0.0.1:8000/api/airports/JFK
curl http://127.0.0.1:8000/api/airports/JFK/board
curl http://127.0.0.1:8000/api/weather/metar/KJFK
curl http://127.0.0.1:8000/api/weather/taf/KJFK

# Aircraft metadata / route
curl http://127.0.0.1:8000/api/aircraft/A835AF
curl http://127.0.0.1:8000/api/routes/UAL123

# Source list
curl http://127.0.0.1:8000/api/sources
```

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/flights/nearby` | Live aircraft near lat/lon (`radius_nm` ≤ 250) |
| GET | `/api/flights/hex/{hex}` | Live position by ICAO24 |
| GET | `/api/flights/callsign/{id}` | Live position by callsign |
| GET | `/api/flights/registration/{tail}` | Live position by tail number |
| GET | `/api/flights/military` | Aircraft marked military |
| GET | `/api/aircraft/{hex_or_reg}` | Type, owner, photo |
| GET | `/api/routes/{callsign}` | Planned origin / destination |
| GET | `/api/airports/{code}` | Airport by IATA or ICAO |
| GET | `/api/airports/search?q=` | Name / city search |
| GET | `/api/airports/{code}/board` | Airport + METAR + nearby traffic |
| GET | `/api/weather/metar/{icao}` | Current observation |
| GET | `/api/weather/taf/{icao}` | Terminal forecast |
| GET | `/api/sources` | Upstream GitHub projects |

Public ADS-B endpoints are limited to about **1 request/second**. This app serializes those calls and caches nearby results for a few seconds.

## Why not Amadeus / Aviationstack / FlightAware?

Those GitHub clients still need a paid or capped vendor key. This repo only uses sources that are free on GitHub or public government data.

## Tests

```bash
pytest
```
