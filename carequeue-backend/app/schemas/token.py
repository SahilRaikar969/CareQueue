from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.department import DepartmentRead
from app.schemas.patient import PatientCreate, PatientRead


class TokenGenerateRequest(BaseModel):
    department_id: int
    patient: PatientCreate


class TokenRead(BaseModel):
    id: int
    token_number: str
    patient_id: int
    department_id: int
    status: str
    priority: str
    queue_position: int
    estimated_wait_minutes: int
    issued_at: datetime
    called_at: Optional[datetime]
    completed_at: Optional[datetime]

    patient: PatientRead
    department: DepartmentRead

    model_config = ConfigDict(from_attributes=True)


class TokenSimpleRead(BaseModel):
    id: int
    token_number: str
    patient_id: int
    department_id: int
    status: str
    priority: str
    queue_position: int
    estimated_wait_minutes: int
    issued_at: datetime
    called_at: Optional[datetime]
    completed_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)