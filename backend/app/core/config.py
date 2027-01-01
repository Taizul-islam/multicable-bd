from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Proyazan Media Backend API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # PostgreSQL Connection URL with asyncpg driver
    DATABASE_URL: str = "postgresql+asyncpg://postgres:miurin@localhost:5432/multicable_bd_db"

    # SMTP Email Configuration (Zoho Mail Accounts)
    SMTP_HOST: str = "smtp.zoho.com"
    SMTP_PORT: int = 587
    
    # Info Account
    SMTP_USER: Optional[str] = "info@multicablebd.com"
    SMTP_PASSWORD: Optional[str] = "u1t!@2027"
    EMAILS_FROM_EMAIL: str = "info@multicablebd.com"
    EMAILS_FROM_NAME: str = "Proyazan Media"

    # Support Account
    SMTP_SUPPORT_USER: Optional[str] = "support@multicablebd.com"
    SMTP_SUPPORT_PASSWORD: Optional[str] = "rtyc!L8p"

    # Noreply Account
    SMTP_NOREPLY_USER: Optional[str] = "noreply@multicablebd.com"
    SMTP_NOREPLY_PASSWORD: Optional[str] = "skmC$3qg"

    # CORS Origins allowed to communicate with FastAPI
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "https://media.proyazan.com",
        "https://adminmedia.proyazan.com",
        "https://apimedia.proyazan.com",
        "https://proyazan.com",
        "https://www.proyazan.com",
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
