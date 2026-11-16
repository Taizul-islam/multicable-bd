from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Multicable BD Backend API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # PostgreSQL Connection URL with asyncpg driver
    DATABASE_URL: str = "postgresql+asyncpg://postgres:miurin@localhost:5432/multicable_bd_db"

    # SMTP Email Configuration (Zoho Mail)
    SMTP_HOST: str = "smtp.zoho.com"
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = "info@multicablebd.com"
    SMTP_PASSWORD: Optional[str] = "u1t!@2027"
    EMAILS_FROM_EMAIL: str = "info@multicablebd.com"
    EMAILS_FROM_NAME: str = "Multicable BD"

    # CORS Origins allowed to communicate with FastAPI
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://multicablebd.com",
        "https://www.multicablebd.com",
        "https://backend.multicablebd.com",
    ]

    # PayPal Payment Gateway Credentials
    PAYPAL_CLIENT_ID: str = "BAAlX6DOYwM-Po5tIczUvtNzfuKPW_sGvtquCgXmqCrLkd1CWBB4tMxsw-sOvCHF_AnxPTQOnzetX577kg"
    PAYPAL_SECRET_KEY: str = "EP26QqvWwl7S0BSXR7XJdRJ-6p-ECfu-tr6fdJ4Yf-GR8OPCHMmF0bZLaPWVAB216ToOjYlIF6VaBxUr"
    PAYPAL_MODE: str = "live"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
