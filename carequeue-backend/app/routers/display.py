from typing import Annotated

from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.database import get_session
from app.schemas.display import DisplayResponse
from app.services.display_service import get_display_data

router = APIRouter(prefix="/display", tags=["Display"])

SessionDep = Annotated[Session, Depends(get_session)]


@router.get("", response_model=DisplayResponse)
def display_data(session: SessionDep):
    return get_display_data(session)