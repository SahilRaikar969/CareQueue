from datetime import datetime

from fastapi import HTTPException, status
from sqlmodel import Session, select

from app.models.department import Department
from app.models.patient import Patient
from app.models.queue_event import QueueEvent
from app.models.token import Token
from app.schemas.token import TokenGenerateRequest, TokenRead


DEFAULT_CONSULTATION_MINUTES = 8


def build_token_response(
    token: Token,
    patient: Patient,
    department: Department,
) -> TokenRead:
    return TokenRead(
        id=token.id,
        token_number=token.token_number,
        patient_id=token.patient_id,
        department_id=token.department_id,
        status=token.status,
        priority=token.priority,
        queue_position=token.queue_position,
        estimated_wait_minutes=token.estimated_wait_minutes,
        issued_at=token.issued_at,
        called_at=token.called_at,
        completed_at=token.completed_at,
        patient=patient,
        department=department,
    )


def generate_token_number(session: Session, department: Department) -> str:
    statement = select(Token).where(Token.department_id == department.id)
    existing_tokens = session.exec(statement).all()

    next_number = len(existing_tokens) + 1
    date_part = datetime.utcnow().strftime("%Y%m%d")

    return f"{department.code}-{date_part}-{next_number:03d}"


def calculate_queue_position(session: Session, department_id: int) -> int:
    statement = select(Token).where(
        Token.department_id == department_id,
        Token.status == "waiting",
    )
    waiting_tokens = session.exec(statement).all()

    return len(waiting_tokens) + 1


def generate_token(
    session: Session,
    request_data: TokenGenerateRequest,
) -> TokenRead:
    department = session.get(Department, request_data.department_id)

    if not department or not department.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found or inactive.",
        )

    patient = Patient(**request_data.patient.model_dump())
    session.add(patient)
    session.commit()
    session.refresh(patient)

    queue_position = calculate_queue_position(session, department.id)
    estimated_wait_minutes = max(queue_position - 1, 0) * DEFAULT_CONSULTATION_MINUTES

    token = Token(
        token_number=generate_token_number(session, department),
        patient_id=patient.id,
        department_id=department.id,
        status="waiting",
        priority="normal",
        queue_position=queue_position,
        estimated_wait_minutes=estimated_wait_minutes,
    )

    session.add(token)
    session.commit()
    session.refresh(token)

    event = QueueEvent(
        token_id=token.id,
        event_type="generated",
        notes="Normal token generated.",
    )
    session.add(event)
    session.commit()

    return build_token_response(token, patient, department)


def get_token_by_id(session: Session, token_id: int) -> TokenRead:
    token = session.get(Token, token_id)

    if not token:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token not found.",
        )

    patient = session.get(Patient, token.patient_id)
    department = session.get(Department, token.department_id)

    if not patient or not department:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Token data is incomplete.",
        )

    return build_token_response(token, patient, department)