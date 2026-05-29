from sqlmodel import Session, select

from app.models.department import Department
from app.models.patient import Patient
from app.models.token import Token
from app.schemas.display import (
    DepartmentDisplayStatus,
    DisplayResponse,
    DisplayToken,
)


def build_display_token(
    session: Session,
    token: Token,
    department: Department,
) -> DisplayToken | None:
    patient = session.get(Patient, token.patient_id)

    if not patient:
        return None

    return DisplayToken(
        token_id=token.id,
        token_number=token.token_number,
        department_id=department.id,
        department_name=department.name,
        department_code=department.code,
        patient_name=patient.name,
        status=token.status,
        priority=token.priority,
        queue_position=token.queue_position,
    )


def get_display_data(session: Session) -> DisplayResponse:
    departments = session.exec(
        select(Department).where(Department.is_active == True)
    ).all()

    currently_serving = []
    upcoming_tokens = []
    department_statuses = []

    for department in departments:
        serving_statement = select(Token).where(
            Token.department_id == department.id,
            Token.status == "serving",
        )
        serving_token = session.exec(serving_statement).first()

        waiting_statement = (
            select(Token)
            .where(
                Token.department_id == department.id,
                Token.status == "waiting",
            )
            .order_by(Token.queue_position, Token.issued_at)
        )
        waiting_tokens = session.exec(waiting_statement).all()

        if serving_token:
            display_token = build_display_token(session, serving_token, department)
            if display_token:
                currently_serving.append(display_token)

        for token in waiting_tokens[:3]:
            display_token = build_display_token(session, token, department)
            if display_token:
                upcoming_tokens.append(display_token)

        department_statuses.append(
            DepartmentDisplayStatus(
                department_id=department.id,
                department_name=department.name,
                department_code=department.code,
                current_token=serving_token.token_number if serving_token else None,
                waiting_count=len(waiting_tokens),
                next_tokens=[token.token_number for token in waiting_tokens[:3]],
            )
        )

    return DisplayResponse(
        currently_serving=currently_serving,
        upcoming_tokens=upcoming_tokens,
        departments=department_statuses,
    )