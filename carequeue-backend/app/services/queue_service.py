from datetime import datetime

from fastapi import HTTPException, status
from sqlmodel import Session, select

from app.models.department import Department
from app.models.patient import Patient
from app.models.queue_event import QueueEvent
from app.models.token import Token
from app.schemas.token import TokenRead
from app.services.token_service import build_token_response, recalculate_queue_positions


def get_department_queue(session: Session, department_id: int) -> list[TokenRead]:
    department = session.get(Department, department_id)

    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    statement = (
        select(Token)
        .where(Token.department_id == department_id)
        .order_by(Token.queue_position, Token.issued_at)
    )
    tokens = session.exec(statement).all()

    response = []

    for token in tokens:
        patient = session.get(Patient, token.patient_id)

        if patient:
            response.append(build_token_response(token, patient, department))

    return response


def call_next_patient(session: Session, department_id: int) -> TokenRead:
    department = session.get(Department, department_id)

    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    existing_serving_statement = select(Token).where(
        Token.department_id == department_id,
        Token.status == "serving",
    )
    existing_serving = session.exec(existing_serving_statement).first()

    if existing_serving:
        existing_serving.status = "completed"
        existing_serving.completed_at = datetime.utcnow()
        session.add(existing_serving)

    waiting_statement = (
        select(Token)
        .where(
            Token.department_id == department_id,
            Token.status == "waiting",
        )
        .order_by(Token.queue_position, Token.issued_at)
    )
    next_token = session.exec(waiting_statement).first()

    if not next_token:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No waiting patients in this department.",
        )

    next_token.status = "serving"
    next_token.called_at = datetime.utcnow()
    next_token.queue_position = 0
    next_token.estimated_wait_minutes = 0

    session.add(next_token)
    session.commit()
    session.refresh(next_token)

    event = QueueEvent(
        token_id=next_token.id,
        event_type="called",
        notes="Patient called for consultation.",
    )
    session.add(event)
    session.commit()

    recalculate_queue_positions(session, department_id)

    patient = session.get(Patient, next_token.patient_id)

    if not patient:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Patient data missing.",
        )

    return build_token_response(next_token, patient, department)