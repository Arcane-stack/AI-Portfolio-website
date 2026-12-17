from pydantic import BaseModel,Field
from  config.settings import client, MODEL
from typing import Optional

class Experience(BaseModel):
    company: str | None = None
    role: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    is_current: bool | None = None
    raw_duration: str | None = None
    description: str | None = None
    skills_used: list[str] = Field(default_factory=list)


class My_Info(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None

    social_links: list[str] = Field(default_factory=list)
    location: str | None = None

    tecnical_skills: list[str] = Field(default_factory=list)
    soft_skills: list[str] = Field(default_factory=list)

    professional_experience: list[Experience] = Field(
        default_factory=list
    )

    projects: dict[str, str] = Field(default_factory=dict)

    certification: list[str] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)

    cgpa: float | None = None


schema = My_Info.model_json_schema()
