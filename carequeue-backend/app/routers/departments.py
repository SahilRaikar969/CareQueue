from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlmodel import Session, select

from app.database import get_session
from app.models.department import Department
from app.schemas.department import DepartmentCreate, DepartmentRead

router = APIRouter(prefix="/departments", tags=["Departments"])

SessionDep = Annotated[Session, Depends(get_session)]


@router.get("", response_model=list[DepartmentRead])
def get_departments(session: SessionDep):
    statement = select(Department).where(Department.is_active == True)
    departments = session.exec(statement).all()
    return departments


@router.post(
    "",
    response_model=DepartmentRead,
    status_code=status.HTTP_201_CREATED,
)
def create_department(
    department_data: DepartmentCreate,
    session: SessionDep,
):
    department = Department(**department_data.model_dump())

    session.add(department)
    session.commit()
    session.refresh(department)

    return department