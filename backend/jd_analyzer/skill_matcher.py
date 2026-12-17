
def normalize_skill(skill: str) -> str:

    return skill.lower().strip()


# Aliases for skills that mean the same thing
SKILL_ALIASES = {
    "ml": "machine learning",
    "js": "javascript",
    "postgres": "postgresql",
    "aws": "amazon web services",
    "nlp": "natural language processing"
}


def canonicalize_skill(skill: str) -> str:

    normalized = normalize_skill(skill)

    return SKILL_ALIASES.get(
        normalized,
        normalized
    )


def get_resume_skills(resume_data: dict) -> list[str]:

    skills = set()

    # Support both spellings of your resume field
    technical_skills = resume_data.get(
        "technical_skills",
        resume_data.get("tecnical_skills", [])
    )

    for skill in technical_skills:
        skills.add(canonicalize_skill(skill))

    # Skills explicitly listed under experience
    for experience in resume_data.get(
        "professional_experience", []
    ):

        for skill in experience.get("skills_used", []):
            skills.add(canonicalize_skill(skill))

    return sorted(skills)


def compare_skills(resume_data: dict, jd_data: dict):

    resume_skills = set(
        get_resume_skills(resume_data)
    )

    required_skills = {
        canonicalize_skill(skill)
        for skill in jd_data.get("required_skills", [])
    }

    preferred_skills = {
        canonicalize_skill(skill)
        for skill in jd_data.get("preferred_skills", [])
    }

    matched_required = resume_skills & required_skills
    missing_required = required_skills - resume_skills

    matched_preferred = resume_skills & preferred_skills
    missing_preferred = preferred_skills - resume_skills

    return {
        "matched_required": sorted(matched_required),
        "missing_required": sorted(missing_required),

        "matched_preferred": sorted(matched_preferred),
        "missing_preferred": sorted(missing_preferred),

        "total_required": len(required_skills),
        "total_preferred": len(preferred_skills)
    }
