from datetime import datetime, time

from sqlmodel import Session, select

from app.models.department import Department
from app.models.token import Token
from app.schemas.report import DailyReport, DepartmentReport


def get_today_range():
    today = datetime.utcnow().date()
    start = datetime.combine(today, time.min)
    end = datetime.combine(today, time.max)
    return start, end


def get_daily_report(session: Session) -> DailyReport:
    start, end = get_today_range()

    statement = select(Token).where(
        Token.issued_at >= start,
        Token.issued_at <= end,
    )
    tokens = session.exec(statement).all()

    total = len(tokens)

    waiting = len([token for token in tokens if token.status == "waiting"])
    serving = len([token for token in tokens if token.status == "serving"])
    completed = len([token for token in tokens if token.status == "completed"])
    skipped = len([token for token in tokens if token.status == "skipped"])
    cancelled = len([token for token in tokens if token.status == "cancelled"])
    emergency = len([token for token in tokens if token.priority == "emergency"])

    completed_with_wait = [
        token for token in tokens if token.called_at and token.issued_at
    ]

    if completed_with_wait:
        total_wait = sum(
            (token.called_at - token.issued_at).total_seconds() / 60
            for token in completed_with_wait
        )
        average_wait = round(total_wait / len(completed_with_wait), 2)
    else:
        average_wait = 0.0

    return DailyReport(
        total_patients=total,
        waiting=waiting,
        serving=serving,
        completed=completed,
        skipped=skipped,
        cancelled=cancelled,
        emergency=emergency,
        average_wait_minutes=average_wait,
    )


def get_department_reports(session: Session) -> list[DepartmentReport]:
    departments = session.exec(select(Department)).all()
    reports = []

    for department in departments:
        statement = select(Token).where(Token.department_id == department.id)
        tokens = session.exec(statement).all()

        reports.append(
            DepartmentReport(
                department_id=department.id,
                department_name=department.name,
                department_code=department.code,
                total_tokens=len(tokens),
                waiting=len([token for token in tokens if token.status == "waiting"]),
                serving=len([token for token in tokens if token.status == "serving"]),
                completed=len([token for token in tokens if token.status == "completed"]),
                skipped=len([token for token in tokens if token.status == "skipped"]),
                cancelled=len([token for token in tokens if token.status == "cancelled"]),
                emergency=len([token for token in tokens if token.priority == "emergency"]),
            )
        )

    return reports