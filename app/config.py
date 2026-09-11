from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Free Flight API"
    user_agent: str = (
        "doont-free-flight-api/1.0 "
        "(https://github.com/nikuislob/doont-; personal non-commercial)"
    )
    request_timeout: float = 12.0

    adsb_fi_base: str = "https://opendata.adsb.fi/api"
    adsb_lol_base: str = "https://api.adsb.lol"
    adsbdb_base: str = "https://api.adsbdb.com/v0"
    weather_base: str = "https://aviationweather.gov/api/data"

    adsb_min_interval: float = 1.05
    nearby_cache_ttl: float = 4.0
    metadata_cache_ttl: float = 3600.0
    weather_cache_ttl: float = 120.0
    max_nearby_radius_nm: int = 250


settings = Settings()
