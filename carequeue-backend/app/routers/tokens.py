from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlmodel import Session

from app.database import get_session
from app.schemas.token import TokenGenerateRequest, TokenRead
from app.services.token_service import (
    generate_emergency_token,
    generate_token,
    get_token_by_id,
    update_token_status,
)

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


@router.post(
    "/emergency",
    response_model=TokenRead,
    status_code=status.HTTP_201_CREATED,
)
def create_emergency_token(
    request_data: TokenGenerateRequest,
    session: SessionDep,
):
    return generate_emergency_token(session, request_data)


@router.get("/{token_id}", response_model=TokenRead)
def get_token(
    token_id: int,
    session: SessionDep,
):
    return get_token_by_id(session, token_id)


@router.patch("/{token_id}/complete", response_model=TokenRead)
def complete_token(
    token_id: int,
    session: SessionDep,
):
    return update_token_status(session, token_id, "completed", "completed")


@router.patch("/{token_id}/skip", response_model=TokenRead)
def skip_token(
    token_id: int,
    session: SessionDep,
):
    return update_token_status(session, token_id, "skipped", "skipped")


@router.patch("/{token_id}/cancel", response_model=TokenRead)
def cancel_token(
    token_id: int,
    session: SessionDep,
):
    return update_token_status(session, token_id, "cancelled", "cancelled")