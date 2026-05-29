from typing import Optional

from pydantic import BaseModel


class DisplayToken(BaseModel):
    token_id: int
    token_number: str
    department_id: int
    department_name: str
    department_code: str
    patient_name: str
    status: str
    priority: str
    queue_position: int


class DepartmentDisplayStatus(BaseModel):
    department_id: int
    department_name: str
    department_code: str
    current_token: Optional[str]
    waiting_count: int
    next_tokens: list[str]


class DisplayResponse(BaseModel):
    currently_serving: list[DisplayToken]
    upcoming_tokens: list[DisplayToken]
    departments: list[DepartmentDisplayStatus]