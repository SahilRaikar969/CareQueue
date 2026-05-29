from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class QueueEvent(SQLModel, table=True):
    __tablename__ = "queue_events"

    id: Optional[int] = Field(default=None, primary_key=True)
    token_id: int = Field(foreign_key="tokens.id")
    event_type: str = Field(index=True, max_length=50)
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    notes: Optional[str] = Field(default=None, max_length=255)