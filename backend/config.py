
import os
from urllib.parse import quote_plus
from dotenv import load_dotenv

load_dotenv()


class Config:

    # Security keys
    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

    # Database configuration
    DB_USER = os.getenv("DB_USER")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_NAME = os.getenv("DB_NAME")

    # Check required configuration
    if not SECRET_KEY:
        raise ValueError("SECRET_KEY is missing from .env")

    if not JWT_SECRET_KEY:
        raise ValueError("JWT_SECRET_KEY is missing from .env")

    if not DB_USER or not DB_NAME:
        raise ValueError("Database configuration is incomplete.")

    # Database connection
    SQLALCHEMY_DATABASE_URI = (
        f"mysql+pymysql://{quote_plus(DB_USER)}:"
        f"{quote_plus(DB_PASSWORD)}@{DB_HOST}/{DB_NAME}"
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # JWT configuration
    JWT_ACCESS_TOKEN_EXPIRES = 3600
