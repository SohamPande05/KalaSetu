from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    environment: str = "development"
    supabase_url: str = ""
    supabase_anon_key: str = ""
    sarvam_api_key: str = ""
    gemini_api_key: str = ""
    gemini_model: str = "gemini-helium"
    rate_limit_requests: int = 10
    rate_limit_window_seconds: int = 60
    provider_timeout_seconds: float = 60.0
    cors_allowed_origins: str = (
        "http://localhost:8081,"
        "http://127.0.0.1:8081,"
        "http://localhost:19006,"
        "http://127.0.0.1:19006"
    )

    @property
    def cors_origins_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.cors_allowed_origins.split(",")
            if origin.strip()
        ]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
