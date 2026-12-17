
from pathlib import Path

from resume.resume_extractor import (
    get_text_from_file,
    parse_resume
)


BASE_DIR = Path(__file__).resolve().parent.parent

RESUME_PATH = BASE_DIR / "resume_file" / "Resume_Alok.pdf"

JSON_PATH = BASE_DIR / "resume" / "resume_profile.json"


def update_resume_profile():

    if not RESUME_PATH.exists():
        raise FileNotFoundError(
            f"Resume not found: {RESUME_PATH}"
        )

    print("Extracting resume...")

    resume_text = get_text_from_file(str(RESUME_PATH))

    parsed_resume = parse_resume(resume_text)

    # Validate and convert to JSON
    resume_json = parsed_resume.model_dump_json(indent=4)

    # Save JSON
    JSON_PATH.write_text(
        resume_json,
        encoding="utf-8"
    )

    print("Resume profile successfully updated!")

    return parsed_resume


if __name__ == "__main__":
    update_resume_profile()
