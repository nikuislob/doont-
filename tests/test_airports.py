from app.clients.airports import airport_index


def test_lookup_iata_and_icao() -> None:
    jfk = airport_index.get("JFK")
    kjfk = airport_index.get("kjfk")
    assert jfk is not None
    assert kjfk is not None
    assert jfk.icao == "KJFK"
    assert jfk.name == kjfk.name


def test_search_prefers_named_match() -> None:
    result = airport_index.search("heathrow")
    assert result.count >= 1
    assert any(airport.iata == "LHR" for airport in result.airports)


def test_nearby_jfk_includes_lga() -> None:
    jfk = airport_index.get("JFK")
    assert jfk is not None
    nearby = airport_index.nearby(jfk.lat, jfk.lon, limit=8)
    codes = {airport.iata or airport.icao for airport in nearby.airports}
    assert "JFK" in codes
    assert "LGA" in codes or "EWR" in codes
