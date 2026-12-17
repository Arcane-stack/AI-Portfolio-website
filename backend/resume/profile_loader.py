from pathlib import Path
from resume.resume_parser import My_Info


BASE_DIR = Path(__file__).resolve().parent.parent

PROFILE_PATH = BASE_DIR / "resume" / "resume_profile.json"


def load_resume_profile():

    if not PROFILE_PATH.exists():
        raise FileNotFoundError(
            "Resume profile not found. Run update_profile.py first."
        )

    parsed_resume = My_Info.model_validate_json(
        PROFILE_PATH.read_text(encoding="utf-8")
    )

    return parsed_resume