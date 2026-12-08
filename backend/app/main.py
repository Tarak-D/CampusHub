import os
from contextlib import asynccontextmanager
from datetime import date, timedelta
from typing import Literal

from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import models, schemas
from .database import Base, SessionLocal, engine, get_db


def seed_data() -> None:
    with SessionLocal() as db:
        if db.scalar(select(func.count()).select_from(models.Assignment)) == 0:
            today = date.today()
            db.add_all(
                [
                    models.Assignment(
                        title="Machine Learning Project",
                        subject="Artificial Intelligence",
                        description="Model training and evaluation report.",
                        due_date=today + timedelta(days=2),
                        priority="high",
                        status="in_progress",
                    ),
                    models.Assignment(
                        title="Database Management Assignment",
                        subject="DBMS",
                        description="Normalization and ER schema design.",
                        due_date=today + timedelta(days=3),
                        priority="medium",
                    ),
                    models.Assignment(
                        title="Deep Learning Report",
                        subject="Deep Learning",
                        description="CNN architecture benchmark summary.",
                        due_date=today + timedelta(days=5),
                        priority="high",
                    ),
                    models.Assignment(
                        title="Python Programming Lab",
                        subject="Programming",
                        description="Data structures and recursion exercises.",
                        due_date=today - timedelta(days=2),
                        priority="low",
                        status="completed",
                    ),
                    models.Assignment(
                        title="TCP/IP Socket Lab",
                        subject="Computer Networks",
                        description="Multi-client chat server implementation.",
                        due_date=today + timedelta(days=9),
                        priority="medium",
                        status="in_progress",
                    ),
                    models.Assignment(
                        title="SQL Query Optimization Set",
                        subject="DBMS",
                        description="Indexing and execution plan analysis.",
                        due_date=today + timedelta(days=11),
                        priority="high",
                    ),
                    models.Assignment(
                        title="Heuristic Search Problem Set",
                        subject="Artificial Intelligence",
                        description="A-star pathfinding and admissibility proofs.",
                        due_date=today + timedelta(days=13),
                        priority="medium",
                    ),
                    models.Assignment(
                        title="Linear Algebra Problem Set",
                        subject="Mathematics",
                        description="Review eigenvalues and matrix transformations.",
                        due_date=today - timedelta(days=1),
                        priority="high",
                    ),
                    models.Assignment(
                        title="Unit Testing Workshop",
                        subject="Programming",
                        description="Pytest fixtures and coverage suite.",
                        due_date=today - timedelta(days=4),
                        priority="low",
                        status="completed",
                    ),
                ]
            )
        if db.scalar(select(func.count()).select_from(models.StudyResource)) == 0:
            db.add_all(
                [
                    models.StudyResource(
                        title="Machine Learning Notes",
                        subject="AI",
                        description="Supervised learning, bias-variance, and cross-validation.",
                        url="https://scikit-learn.org/stable/user_guide.html",
                        resource_type="PDF",
                    ),
                    models.StudyResource(
                        title="SQL Query Guide",
                        subject="DBMS",
                        description="Joins, window functions, CTEs, and optimization patterns.",
                        url="https://mode.com/sql-tutorial/",
                        resource_type="Document",
                    ),
                    models.StudyResource(
                        title="Neural Networks Introduction",
                        subject="Deep Learning",
                        description="Perceptrons, activation, backpropagation, and loss.",
                        url="https://www.deeplearningbook.org/",
                        resource_type="PDF",
                    ),
                    models.StudyResource(
                        title="Python Cheat Sheet",
                        subject="Programming",
                        description="Language basics and standard library reference.",
                        url="https://docs.python.org/3/tutorial/",
                        resource_type="PDF",
                    ),
                    models.StudyResource(
                        title="Gradient Descent & Optimizers",
                        subject="Deep Learning",
                        description="Lecture notes covering common optimization methods.",
                        url="https://www.deeplearningbook.org/contents/optimization.html",
                        resource_type="Slides",
                    ),
                    models.StudyResource(
                        title="TCP/IP Protocol Summary",
                        subject="Computer Networks",
                        description="Handshake, congestion control, and subnetting.",
                        url="https://www.cloudflare.com/learning/network-layer/what-is-tcp-ip/",
                        resource_type="PDF",
                    ),
                    models.StudyResource(
                        title="ER Modeling & Normalization",
                        subject="DBMS",
                        description="Database normalization from 1NF to BCNF.",
                        url="https://www.ibm.com/think/topics/database-normalization",
                        resource_type="Document",
                    ),
                    models.StudyResource(
                        title="Search Algorithms Deck",
                        subject="AI",
                        description="BFS, DFS, uniform-cost search, A-star, and heuristics.",
                        url="https://www.cs.cmu.edu/~15281-s24/",
                        resource_type="Slides",
                    ),
                ]
            )
        db.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_data()
    yield


app = FastAPI(title="CampusHub API", version="1.0.0", lifespan=lifespan)
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,"
        "https://campus-hub-tarak-d.vercel.app",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/dashboard", response_model=schemas.DashboardStats)
def get_dashboard(db: Session = Depends(get_db)) -> schemas.DashboardStats:
    today = date.today()
    week_end = today + timedelta(days=7)
    pending = db.scalar(
        select(func.count()).select_from(models.Assignment).where(
            models.Assignment.status == "pending"
        )
    )
    in_progress = db.scalar(
        select(func.count()).select_from(models.Assignment).where(
            models.Assignment.status == "in_progress"
        )
    )
    completed = db.scalar(
        select(func.count()).select_from(models.Assignment).where(
            models.Assignment.status == "completed"
        )
    )
    total_assignments = db.scalar(
        select(func.count()).select_from(models.Assignment)
    )
    due_this_week = db.scalar(
        select(func.count()).select_from(models.Assignment).where(
            models.Assignment.status != "completed",
            models.Assignment.due_date >= today,
            models.Assignment.due_date <= week_end,
        )
    )
    total_resources = db.scalar(
        select(func.count()).select_from(models.StudyResource)
    )
    deadlines = db.scalars(
        select(models.Assignment)
        .where(
            models.Assignment.status != "completed",
            models.Assignment.due_date >= today,
        )
        .order_by(models.Assignment.due_date)
        .limit(5)
    ).all()
    resources = db.scalars(
        select(models.StudyResource)
        .order_by(models.StudyResource.created_at.desc(), models.StudyResource.id.desc())
        .limit(4)
    ).all()
    return schemas.DashboardStats(
        pending_assignments=pending or 0,
        in_progress_assignments=in_progress or 0,
        completed_assignments=completed or 0,
        total_assignments=total_assignments or 0,
        due_this_week=due_this_week or 0,
        total_resources=total_resources or 0,
        upcoming_deadlines=deadlines,
        recent_resources=resources,
    )


@app.get("/api/assignments", response_model=list[schemas.AssignmentRead])
def list_assignments(
    status_filter: Literal["pending", "in_progress", "completed"] | None = Query(
        default=None, alias="status"
    ),
    subject: str | None = None,
    priority: Literal["low", "medium", "high"] | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
) -> list[models.Assignment]:
    query = select(models.Assignment)
    if status_filter:
        query = query.where(models.Assignment.status == status_filter)
    if subject:
        query = query.where(models.Assignment.subject == subject)
    if priority:
        query = query.where(models.Assignment.priority == priority)
    if search:
        term = f"%{search}%"
        query = query.where(
            models.Assignment.title.ilike(term)
            | models.Assignment.subject.ilike(term)
            | models.Assignment.description.ilike(term)
        )
    return list(db.scalars(query.order_by(models.Assignment.due_date)).all())


@app.post(
    "/api/assignments",
    response_model=schemas.AssignmentRead,
    status_code=status.HTTP_201_CREATED,
)
def create_assignment(
    payload: schemas.AssignmentCreate, db: Session = Depends(get_db)
) -> models.Assignment:
    assignment = models.Assignment(**payload.model_dump())
    db.add(assignment)
    db.commit()
    db.refresh(assignment)
    return assignment


@app.put("/api/assignments/{assignment_id}", response_model=schemas.AssignmentRead)
def update_assignment(
    assignment_id: int,
    payload: schemas.AssignmentUpdate,
    db: Session = Depends(get_db),
) -> models.Assignment:
    assignment = db.get(models.Assignment, assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    for field, value in payload.model_dump().items():
        setattr(assignment, field, value)
    db.commit()
    db.refresh(assignment)
    return assignment


@app.delete("/api/assignments/{assignment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_assignment(assignment_id: int, db: Session = Depends(get_db)) -> Response:
    assignment = db.get(models.Assignment, assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    db.delete(assignment)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/api/resources", response_model=list[schemas.ResourceRead])
def list_resources(
    subject: str | None = None,
    search: str | None = None,
    resource_type: Literal["PDF", "Document", "Slides"] | None = Query(
        default=None, alias="type"
    ),
    db: Session = Depends(get_db),
) -> list[models.StudyResource]:
    query = select(models.StudyResource)
    if subject:
        query = query.where(models.StudyResource.subject == subject)
    if resource_type:
        query = query.where(models.StudyResource.resource_type == resource_type)
    if search:
        term = f"%{search}%"
        query = query.where(
            models.StudyResource.title.ilike(term)
            | models.StudyResource.subject.ilike(term)
            | models.StudyResource.description.ilike(term)
        )
    return list(
        db.scalars(
            query.order_by(
                models.StudyResource.created_at.desc(), models.StudyResource.id.desc()
            )
        ).all()
    )


@app.post(
    "/api/resources",
    response_model=schemas.ResourceRead,
    status_code=status.HTTP_201_CREATED,
)
def create_resource(
    payload: schemas.ResourceCreate, db: Session = Depends(get_db)
) -> models.StudyResource:
    resource = models.StudyResource(**payload.model_dump())
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource


@app.put("/api/resources/{resource_id}", response_model=schemas.ResourceRead)
def update_resource(
    resource_id: int,
    payload: schemas.ResourceUpdate,
    db: Session = Depends(get_db),
) -> models.StudyResource:
    resource = db.get(models.StudyResource, resource_id)
    if resource is None:
        raise HTTPException(status_code=404, detail="Study resource not found")
    for field, value in payload.model_dump().items():
        setattr(resource, field, value)
    db.commit()
    db.refresh(resource)
    return resource


@app.delete("/api/resources/{resource_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resource(resource_id: int, db: Session = Depends(get_db)) -> Response:
    resource = db.get(models.StudyResource, resource_id)
    if resource is None:
        raise HTTPException(status_code=404, detail="Study resource not found")
    db.delete(resource)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
