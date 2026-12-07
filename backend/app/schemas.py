from datetime import date, datetime, timezone
from typing import Literal
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator


class AssignmentFields(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    subject: str = Field(min_length=1, max_length=80)
    description: str = Field(default="", max_length=4000)
    due_date: date
    priority: Literal["low", "medium", "high"] = "medium"
    status: Literal["pending", "in_progress", "completed"] = "pending"


class AssignmentCreate(AssignmentFields):
    pass


class AssignmentUpdate(AssignmentFields):
    pass


class AssignmentRead(AssignmentFields):
    model_config = ConfigDict(from_attributes=True)
    id: int


class ResourceFields(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    subject: str = Field(min_length=1, max_length=80)
    description: str = Field(default="", max_length=4000)
    url: str = Field(min_length=1, max_length=2048)
    resource_type: Literal["PDF", "Document", "Slides"] = "Document"

    @field_validator("url")
    @classmethod
    def validate_http_url(cls, value: str) -> str:
        parsed = urlparse(value)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError("URL must be a valid http or https link")
        return value


class ResourceCreate(ResourceFields):
    pass


class ResourceUpdate(ResourceFields):
    pass


class ResourceRead(ResourceFields):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime

    @field_serializer("created_at")
    def serialize_created_at_utc(self, value: datetime) -> datetime:
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)


class DashboardStats(BaseModel):
    pending_assignments: int
    in_progress_assignments: int
    completed_assignments: int
    total_assignments: int
    due_this_week: int
    total_resources: int
    upcoming_deadlines: list[AssignmentRead]
    recent_resources: list[ResourceRead]
