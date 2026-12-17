
def calculate_match_score(skill_results: dict):

    total_required = skill_results["total_required"]
    total_preferred = skill_results["total_preferred"]

    matched_required = len(
        skill_results["matched_required"]
    )

    matched_preferred = len(
        skill_results["matched_preferred"]
    )

    # No skills available for comparison
    if total_required == 0 and total_preferred == 0:
        return None

    required_score = (
        matched_required / total_required
        if total_required > 0
        else 0
    )

    preferred_score = (
        matched_preferred / total_preferred
        if total_preferred > 0
        else 0
    )

    # If there are no preferred skills,
    # required skills account for 100% of the score.
    if total_required == 0:
        final_score = preferred_score * 100

    elif total_preferred == 0:
        final_score = required_score * 100

    else:
        final_score = (
            required_score * 0.80
            + preferred_score * 0.20
        ) * 100

    return round(final_score, 2)
