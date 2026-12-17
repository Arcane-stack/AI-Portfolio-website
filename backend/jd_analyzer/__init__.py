
from  jd_analyzer.document_processor import Extract_document_text

from  jd_analyzer.jd_extractor import (
    classify_document,
    extract_jd_information
)

from  jd_analyzer.skill_matcher import compare_skills

from  jd_analyzer.scoring import calculate_match_score

from  jd_analyzer.report_generator import generate_analysis


def analyze_job_description(
    file_bytes: bytes,
    filename: str,
    parsed_resume
):

    # STEP 1: Extract JD text
    jd_text = Extract_document_text(
        file_bytes,
        filename
    )

    # STEP 2: Verify document type
    classification = classify_document(jd_text)

    if not classification.is_job_description:
        raise ValueError(
            f"Not a valid Job Description: {classification.reason}"
        )

    if classification.confidence < 0.80:
        raise ValueError(
            "Could not confidently identify this document as a JD."
        )

    # STEP 3: Extract JD information
    jd = extract_jd_information(jd_text)

    if not jd.required_skills and not jd.preferred_skills:
        raise ValueError(
            "No job skills could be extracted from this document."
        )

    # STEP 4: Convert resume Pydantic object into dictionary
    resume_data = parsed_resume.model_dump()

    jd_data = jd.model_dump()

    # STEP 5: Compare skills
    skill_results = compare_skills(
        resume_data,
        jd_data
    )

    # STEP 6: Calculate score
    match_score = calculate_match_score(
        skill_results
    )

    # STEP 7: Generate report
    report = generate_analysis(
        resume_data,
        jd_data,
        skill_results,
        match_score
    )

    return {
        "classification": classification,
        "jd_details": jd,
        "skill_comparison": skill_results,
        "match_score": match_score,
        "report": report
    }
