
from config.supabase_client import supabase
from resume.resume_parser import My_Info


TABLE_NAME = "resume_profiles"
PROFILE_ID = "primary"


from datetime import datetime, timezone

def save_resume_profile(parsed_resume: My_Info):
    profile_data = parsed_resume.model_dump(mode="json")

    response = supabase.table(TABLE_NAME).upsert(
        {
            "id": PROFILE_ID,
            "profile": profile_data,
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        on_conflict="id"
    ).execute()

    return response

def load_resume_profile() -> My_Info:

    response = (
        supabase.table(TABLE_NAME)
        .select("profile")
        .eq("id", PROFILE_ID)
        .single()
        .execute()
    )

    profile_data = response.data["profile"]

    return My_Info.model_validate(profile_data)
