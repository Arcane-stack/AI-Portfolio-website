from pydantic import BaseModel,Field

class Document_classification(BaseModel):
    is_job_description:bool
    confidence:float= Field(
        ge=0,
        le=1
    )   
    document_type:str
    reason:str
class JD(BaseModel):
    role:str
    responsibilities:str
    job_title: str | None = None

    company_name: str | None = None

    location: str | None = None

    employment_type: str | None = None

    experience_required: str | None = None

    education_required: list[str] = Field(
        default_factory=list
    )

    required_skills: list[str] = Field(
        default_factory=list
    )

    preferred_skills: list[str] = Field(
        default_factory=list
    )

    responsibilities: list[str] = Field(
        default_factory=list
    )

    qualifications: list[str] = Field(
        default_factory=list
    )


schema=JD.model_json_schema()
