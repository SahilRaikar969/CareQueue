from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class Patient(SQLModel, table=True):
    __tablename__ = "patients"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True, max_length=100)
    age: int = Field(ge=0, le=120)
    gender: str = Field(max_length=20)
    phone: str = Field(max_length=20)
    created_at: datetime = Field(default_factory=datetime.utcnow)