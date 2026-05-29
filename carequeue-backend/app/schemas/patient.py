from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PatientCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    age: int = Field(ge=0, le=120)
    gender: str = Field(min_length=1, max_length=20)
    phone: str = Field(min_length=7, max_length=20)


class PatientRead(BaseModel):
    id: int
    name: str
    age: int
    gender: str
    phone: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)