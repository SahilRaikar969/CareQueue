from pydantic import BaseModel


class DailyReport(BaseModel):
    total_patients: int
    waiting: int
    serving: int
    completed: int
    skipped: int
    cancelled: int
    emergency: int
    average_wait_minutes: float


class DepartmentReport(BaseModel):
    department_id: int
    department_name: str
    department_code: str
    total_tokens: int
    waiting: int
    serving: int
    completed: int
    skipped: int
    cancelled: int
    emergency: int