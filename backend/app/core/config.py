import json
import os
from typing import Any, List
from pydantic import BeforeValidator, computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing_extensions import Annotated

def parse_cors(v: Any) -> List[str]:
    if isinstance(v, str) and not v.startswith("["):
        return [i.strip() for i in v.split(",")]
    elif isinstance(v, (list, str)):
        try:
            return json.loads(v) if isinstance(v, str) else v
        except json.JSONDecodeError:
            return [v]
    return []

# Dynamically locate the .env file if it's in a parent directory
env_file_path = ".env"
if not os.path.exists(env_file_path):
    if os.path.exists("../.env"):
        env_file_path = "../.env"
    elif os.path.exists("../../.env"):
        env_file_path = "../../.env"
    elif os.path.exists("../../../.env"):
        env_file_path = "../../../.env"

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=env_file_path, env_ignore_empty=True, extra="ignore"
    )

    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 11520  # 8 days

    POSTGRES_SERVER: str
    POSTGRES_PORT: int = 5432
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str

    BACKEND_CORS_ORIGINS: Annotated[
        List[str], BeforeValidator(parse_cors)
    ] = []

    @computed_field
    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

settings = Settings()
