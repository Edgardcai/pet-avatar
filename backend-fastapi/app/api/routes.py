from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..db.database import get_db
from ..db import models
from ..schemas import PetCreate, PetRead, PersonaUpdate, MemoryCreate, MemoryRead

api_router = APIRouter()

@api_router.get("/pets", response_model=list[PetRead])
def list_pets(db: Session = Depends(get_db)):
    return db.query(models.Pet).all()

@api_router.post("/pets", response_model=PetRead)
def create_pet(payload: PetCreate, db: Session = Depends(get_db)):
    pet = models.Pet(
        name=payload.name,
        species=payload.species,
        breed=payload.breed,
        appearance=payload.appearance,
    )
    db.add(pet)
    db.commit()
    db.refresh(pet)
    # 初始 persona
    persona = models.Persona(
        pet_id=pet.id,
        honesty=0.5,
        emotionality=0.5,
        extraversion=0.5,
        agreeableness=0.5,
        conscientiousness=0.5,
        openness=0.5,
    )
    db.add(persona)
    db.commit()
    return pet

@api_router.put("/persona/{pet_id}")
def update_persona(pet_id: int, payload: PersonaUpdate, db: Session = Depends(get_db)):
    persona = db.query(models.Persona).filter_by(pet_id=pet_id).first()
    if not persona:
        raise HTTPException(status_code=404, detail="persona not found")
    for field, value in payload.model_dump().items():
        setattr(persona, field, value)
    db.commit()
    return {"status": "ok"}

@api_router.get("/memories/{pet_id}", response_model=list[MemoryRead])
def list_memories(pet_id: int, db: Session = Depends(get_db)):
    return db.query(models.Memory).filter_by(pet_id=pet_id).all()

@api_router.post("/memories/{pet_id}", response_model=MemoryRead)
def add_memory(pet_id: int, payload: MemoryCreate, db: Session = Depends(get_db)):
    mem = models.Memory(pet_id=pet_id, content=payload.content, importance=payload.importance)
    db.add(mem)
    db.commit()
    db.refresh(mem)
    return mem
