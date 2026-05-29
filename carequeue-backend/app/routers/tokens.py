from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlmodel import Session

from app.database import get_session
from app.schemas.token import TokenGenerateRequest, TokenRead
from app.services.token_service import generate_token, get_token_by_id

router = APIRouter(prefix="/tokens", tags=["Tokens"])

SessionDep = Annotated[Session, Depends(get_session)]


@router.post(
    "/generate",
    response_model=TokenRead,
    status_code=status.HTTP_201_CREATED,
)
def create_token(
    request_data: TokenGenerateRequest,
    session: SessionDep,
):
    return generate_token(session, request_data)


@router.get("/{token_id}", response_model=TokenRead)
def get_token(
    token_id: int,
    session: SessionDep,
):
    return get_token_by_id(session, token_id)