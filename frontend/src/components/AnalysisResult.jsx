
import {
  CheckCircle2,
  AlertCircle,
  BriefcaseBusiness,
  Sparkles,
  GraduationCap,
  Target,
  TrendingUp,
  FolderGit2,
  ClipboardCheck,
} from "lucide-react";

function SkillSection({ title, skills, type, icon }) {
  return (
    <div className="result-skill-section">
      <h4>
        {icon}
        {title}
        <span className="skill-count">{skills.length}</span>
      </h4>

      {skills.length > 0 ? (
        <div className="skill-tags">
          {skills.map((skill, index) => (
            <span
              className={`skill-tag ${
                type === "matched" ? "matched-tag" : "missing-tag"
              }`}
              key={`${skill}-${index}`}
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="empty-skill-text">
          {type === "matched"
            ? "No matching skills identified in the resume."
            : "No missing skills identified."}
        </p>
      )}
    </div>
  );
}

function ListSection({ title, items, icon }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <section className="result-section">
      <h3>
        {icon}
        {title}
      </h3>

      <ul className="analysis-list">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function AnalysisResult({ result }) {
  const analysis = result?.analysis || result || {};

  const classification = analysis.classification || {};
  const jd = analysis.jd_details || {};
  const comparison = analysis.skill_comparison || {};
  const report = analysis.report || {};

  // Your backend returns match_score as a number.
  const score = Number(analysis.match_score ?? 0);
  const validScore = Number.isFinite(score)
    ? Math.min(100, Math.max(0, score))
    : 0;

  const matchedRequired = comparison.matched_required || [];
  const missingRequired = comparison.missing_required || [];

  const matchedPreferred = comparison.matched_preferred || [];
  const missingPreferred = comparison.missing_preferred || [];

  const matchedTotal =
    matchedRequired.length + matchedPreferred.length;

  const missingTotal =
    missingRequired.length + missingPreferred.length;

  const totalRequired = comparison.total_required ?? 0;
  const totalPreferred = comparison.total_preferred ?? 0;

  return (
    <div className="analysis-card">

      {/* HEADER */}
      <div className="analysis-heading">
        <div className="analysis-heading-icon">
          <BriefcaseBusiness size={21} />
        </div>

        <div>
          <h3>Job Description Analysis</h3>
          <p>{result?.filename || "Uploaded job description"}</p>
        </div>

        <span className="analysis-status">
          Analysis complete
        </span>
      </div>

      {/* CLASSIFICATION */}
      {classification.is_job_description === false && (
        <div className="analysis-warning">
          <AlertCircle size={18} />
          This document was not classified as a job description.
        </div>
      )}

      {/* JOB DETAILS */}
      <div className="analysis-job-info">
        <span className="analysis-label">JOB ROLE</span>

        <h2>
          {jd.role || jd.job_title || "Job role not specified"}
        </h2>

        <p>
          {jd.company_name || "Company not specified"}
          {jd.location ? ` · ${jd.location}` : ""}
        </p>

        <div className="job-meta">
          {jd.experience_required && (
            <span>
              <GraduationCap size={14} />
              {jd.experience_required}
            </span>
          )}

          {jd.employment_type && (
            <span>{jd.employment_type}</span>
          )}
        </div>

        {classification.confidence != null && (
          <p className="classification-confidence">
            Document classification confidence:{" "}
            {(classification.confidence * 100).toFixed(0)}%
          </p>
        )}
      </div>

      {/* MATCH SCORE */}
      <section className="score-section">
        <div className="score-top">
          <div>
            <span className="analysis-label">OVERALL RESUME MATCH</span>
            <p className="score-description">
              Based on the skill comparison in your resume.
            </p>
          </div>

          <strong>{validScore.toFixed(2)}%</strong>
        </div>

        <div className="score-track">
          <div
            className="score-fill"
            style={{ width: `${validScore}%` }}
          />
        </div>

        <div className="score-summary">
          <span>{matchedTotal} matched skills</span>
          <span>{missingTotal} skills not found</span>
        </div>
      </section>

      {/* REQUIRED SKILLS */}
      <section className="result-section">
        <div className="section-heading">
          <Target size={18} />
          <div>
            <h3>Required Skills</h3>
            <p>
              {matchedRequired.length} matched out of {totalRequired}
            </p>
          </div>
        </div>

        <div className="skills-grid">
          <SkillSection
            title="Matched"
            skills={matchedRequired}
            type="matched"
            icon={<CheckCircle2 size={16} />}
          />

          <SkillSection
            title="Not found in resume"
            skills={missingRequired}
            type="missing"
            icon={<AlertCircle size={16} />}
          />
        </div>
      </section>

      {/* PREFERRED SKILLS */}
      <section className="result-section">
        <div className="section-heading">
          <Sparkles size={18} />
          <div>
            <h3>Preferred Skills</h3>
            <p>
              {matchedPreferred.length} matched out of {totalPreferred}
            </p>
          </div>
        </div>

        <div className="skills-grid">
          <SkillSection
            title="Matched"
            skills={matchedPreferred}
            type="matched"
            icon={<CheckCircle2 size={16} />}
          />

          <SkillSection
            title="Not found in resume"
            skills={missingPreferred}
            type="missing"
            icon={<AlertCircle size={16} />}
          />
        </div>
      </section>

      {/* RESPONSIBILITIES */}
      <ListSection
        title="Key Responsibilities"
        items={jd.responsibilities}
        icon={<ClipboardCheck size={18} />}
      />

      {/* STRENGTHS */}
      <ListSection
        title="Your Strengths"
        items={report.strengths}
        icon={<CheckCircle2 size={18} />}
      />

      {/* SKILL GAPS */}
      <ListSection
        title="Areas to Improve"
        items={report.skill_gaps}
        icon={<Target size={18} />}
      />

      {/* RELEVANT PROJECTS */}
      <ListSection
        title="Relevant Projects"
        items={report.relevant_projects}
        icon={<FolderGit2 size={18} />}
      />

      {/* EXPERIENCE */}
      {report.experience_assessment && (
        <section className="result-section">
          <div className="section-heading">
            <BriefcaseBusiness size={18} />
            <h3>Experience Assessment</h3>
          </div>

          <p className="assessment-text">
            {report.experience_assessment}
          </p>
        </section>
      )}

      {/* RECOMMENDATIONS */}
      <ListSection
        title=" Recommended Next Steps for the Candidate"
        items={report.recommendations}
        icon={<TrendingUp size={18} />}
      />

      {/* FINAL VERDICT */}
      {report.final_verdict && (
        <div className="final-verdict">
          <div className="section-heading">
            <Sparkles size={18} />
            <h3>Final Assessment</h3>
          </div>

          <p>{report.final_verdict}</p>
        </div>
      )}

      <p className="font-bold analysis-footnote">
        A skill marked as not found means that the supplied resume
        does not provide evidence of that skill. It does not necessarily
        mean the candidate lacks that ability. The match score is not
        a guarantee of hiring or selection.
      </p>
    </div>
  );
}

export default AnalysisResult;
