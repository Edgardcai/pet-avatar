from sqlalchemy import Integer, String, Float, Text, ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from .database import engine

class Base(DeclarativeBase):
    pass

class Pet(Base):
    __tablename__ = "pets"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(128))
    species: Mapped[str] = mapped_column(String(32))  # cat/dog
    breed: Mapped[str] = mapped_column(String(64), default="")
    appearance: Mapped[str] = mapped_column(Text, default="")  # JSON string for color/size

    persona: Mapped["Persona"] = relationship(back_populates="pet", uselist=False)
    memories: Mapped[list["Memory"]] = relationship(back_populates="pet", cascade="all, delete-orphan")

class Persona(Base):
    __tablename__ = "personas"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    pet_id: Mapped[int] = mapped_column(ForeignKey("pets.id"), index=True, unique=True)

    honesty: Mapped[float] = mapped_column(Float, default=0.5)
    emotionality: Mapped[float] = mapped_column(Float, default=0.5)
    extraversion: Mapped[float] = mapped_column(Float, default=0.5)
    agreeableness: Mapped[float] = mapped_column(Float, default=0.5)
    conscientiousness: Mapped[float] = mapped_column(Float, default=0.5)
    openness: Mapped[float] = mapped_column(Float, default=0.5)

    pet: Mapped[Pet] = relationship(back_populates="persona")

class Memory(Base):
    __tablename__ = "memories"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    pet_id: Mapped[int] = mapped_column(ForeignKey("pets.id"), index=True)
    content: Mapped[str] = mapped_column(Text)
    importance: Mapped[float] = mapped_column(Float, default=0.5)

    pet: Mapped[Pet] = relationship(back_populates="memories")

# 创建表
Base.metadata.create_all(bind=engine)
