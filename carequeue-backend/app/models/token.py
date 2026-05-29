from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class Token(SQLModel, table=True):
    __tablename__ = "tokens"

    id: Optional[int] = Field(default=None, primary_key=True)
    token_number: str = Field(index=True, unique=True, max_length=30)

    patient_id: int = Field(foreign_key="patients.id")
    department_id: int = Field(foreign_key="departments.id")

    status: str = Field(default="waiting", index=True, max_length=20)
    priority: str = Field(default="normal", index=True, max_length=20)

    queue_position: int = Field(default=0)
    estimated_wait_minutes: int = Field(default=0)

    issued_at: datetime = Field(default_factory=datetime.utcnow)
    called_at: Optional[datetime] = Field(default=None)
    completed_at: Optional[datetime] = Field(default=None)