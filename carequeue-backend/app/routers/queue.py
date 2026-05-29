from typing import Annotated

from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.database import get_session
from app.schemas.token import TokenRead
from app.services.queue_service import call_next_patient, get_department_queue

router = APIRouter(prefix="/queue", tags=["Queue"])

SessionDep = Annotated[Session, Depends(get_session)]


@router.get("/{department_id}", response_model=list[TokenRead])
def get_queue(
    department_id: int,
    session: SessionDep,
):
    return get_department_queue(session, department_id)


@router.post("/{department_id}/call-next", response_model=TokenRead)
def call_next(
    department_id: int,
    session: SessionDep,
):
    return call_next_patient(session, department_id)