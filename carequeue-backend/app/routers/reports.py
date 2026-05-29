from typing import Annotated

from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.database import get_session
from app.schemas.report import DailyReport, DepartmentReport
from app.services.report_service import get_daily_report, get_department_reports

router = APIRouter(prefix="/reports", tags=["Reports"])

SessionDep = Annotated[Session, Depends(get_session)]


@router.get("/daily", response_model=DailyReport)
def daily_report(session: SessionDep):
    return get_daily_report(session)


@router.get("/departments", response_model=list[DepartmentReport])
def department_reports(session: SessionDep):
    return get_department_reports(session)