from sqlmodel import Session, select

from app.models.department import Department


DEFAULT_DEPARTMENTS = [
    {
        "name": "General Medicine",
        "code": "GM",
        "description": "General OPD consultation and common health concerns.",
    },
    {
        "name": "Cardiology",
        "code": "CARD",
        "description": "Heart-related consultation and follow-up.",
    },
    {
        "name": "Orthopedics",
        "code": "ORTH",
        "description": "Bone, joint, and muscle-related consultation.",
    },
    {
        "name": "Pediatrics",
        "code": "PED",
        "description": "Child healthcare and pediatric consultation.",
    },
    {
        "name": "Dermatology",
        "code": "DERM",
        "description": "Skin, hair, and allergy-related consultation.",
    },
    {
        "name": "ENT",
        "code": "ENT",
        "description": "Ear, nose, and throat consultation.",
    },
]


def seed_departments(session: Session):
    for department_data in DEFAULT_DEPARTMENTS:
        statement = select(Department).where(
            Department.code == department_data["code"]
        )
        existing_department = session.exec(statement).first()

        if not existing_department:
            department = Department(**department_data)
            session.add(department)

    session.commit()