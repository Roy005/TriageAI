"""
Application configuration settings
"""
from typing import List
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings"""
    
    # API Settings
    API_V1_STR: str = "/api"
    PROJECT_NAME: str = "TriageAI"
    
    # CORS Settings
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]
    
    # Azure Settings (Optional - for production)
    AZURE_SPEECH_KEY: str = ""
    AZURE_SPEECH_REGION: str = "eastus"
    AZURE_VISION_KEY: str = ""
    AZURE_VISION_ENDPOINT: str = ""
    AZURE_OPENAI_KEY: str = ""
    AZURE_OPENAI_ENDPOINT: str = ""
    
    # ML Model Settings
    MODEL_VERSION: str = "1.0.0"
    CONFIDENCE_THRESHOLD: float = 0.75
    
    # Queue Settings
    MAX_QUEUE_SIZE: int = 100
    CRITICAL_WAIT_TIME_MINUTES: int = 5
    HIGH_WAIT_TIME_MINUTES: int = 15
    MEDIUM_WAIT_TIME_MINUTES: int = 45
    LOW_WAIT_TIME_MINUTES: int = 120
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Create settings instance
settings = Settings()
