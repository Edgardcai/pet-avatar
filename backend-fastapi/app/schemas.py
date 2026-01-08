from pydantic import BaseModel, Field

class PetCreate(BaseModel):
    name: str
    species: str
    breed: str | None = None
    appearance: str | None = None  # JSON string

class PetRead(BaseModel):
    id: int
    name: str
    species: str
    breed: str | None = None
    appearance: str | None = None

    class Config:
        from_attributes = True

class PersonaUpdate(BaseModel):
    honesty: float = Field(default=0.5, ge=0.0, le=1.0)
    emotionality: float = Field(default=0.5, ge=0.0, le=1.0)
    extraversion: float = Field(default=0.5, ge=0.0, le=1.0)
    agreeableness: float = Field(default=0.5, ge=0.0, le=1.0)
    conscientiousness: float = Field(default=0.5, ge=0.0, le=1.0)
    openness: float = Field(default=0.5, ge=0.0, le=1.0)

class MemoryCreate(BaseModel):
    content: str
    importance: float = Field(default=0.5, ge=0.0, le=1.0)

class MemoryRead(BaseModel):
    id: int
    pet_id: int
    content: str
    importance: float

    class Config:
        from_attributes = True
