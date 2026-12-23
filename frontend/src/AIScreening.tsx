
import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  FileSearch,
  Filter,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';

export type ScreeningApplication = {
  id: string;
  applicantId: string;
  name: string;
  email: string;
  vacancy: string;
  businessUnit: string;
  location: string;
  branch: string;
  experience: string;
  yearsExperience: number;
  skills: string[];
  match: number | null;
  screening: string;
  status: string;
  applied: string;
};

type Props = {
  applications: ScreeningApplication[];
};

type HRDecision = 'Pending' | 'Proceed to HR Interview' | 'Hold for Clarification' | 'Not Proceeding';

const requirementSets: Record<string, string[]> = {
  'Backend Developer': ['Java', 'Spring Boot', 'PostgreSQL', 'REST API'],
  'Software QA Engineer': ['Selenium', 'Postman', 'SQL', 'Test Automation'],
  'JavaScript Developer': ['JavaScript', 'React', 'Node.js', 'REST API'],
  'Business Analyst': ['Requirements Analysis', 'Process Mapping', 'SQL'],
  'Technical Support Engineer': ['Windows', 'Microsoft 365', 'Networking'],
};

const initialDecisions: Record<string, HRDecision> = {};

export default function AIScreening({ applications }: Props) {
  const vacancyNames = useMemo(
    () => [...new Set(applications.map((a) => a.vacancy))].sort(),
    [applications],
  );

  const [selectedVacancy, setSelectedVacancy] = useState(
    vacancyNames.includes('Backend Developer')
      ? 'Backend Developer'
      : vacancyNames[0] ?? '',
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<Record<string, HRDecision>>(initialDecisions);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [simulatedScreenings, setSimulatedScreenings] = useState<Record<string, number>>({});

  const vacancyApplications = applications.filter(
    (a) => a.vacancy === selectedVacancy,
  );

  const filteredApplications = vacancyApplications.filter((a) => {
    const matchesSearch = [
      a.name,
      a.id,
      a.applicantId,
      a.email,
      a.skills.join(' '),
    ].join(' ').toLowerCase().includes(search.toLowerCase());

    const effectiveStatus = simulatedScreenings[a.id] !== undefined
      ? 'Completed'
      : a.screening;

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Not Started' && effectiveStatus === 'Not Started') ||
      (statusFilter === 'Completed' && effectiveStatus === 'Completed') ||
      (statusFilter === 'Requires Review' && effectiveStatus === 'Requires Review') ||
      (statusFilter === 'HR Review' && a.status.toLowerCase().includes('review'));

    return matchesSearch && matchesStatus;
  });

  const selectedApplication =
    applications.find((a) => a.id === selectedId) ?? null;

  const completedCount = vacancyApplications.filter(
    (a) => a.screening === 'Completed' || simulatedScreenings[a.id] !== undefined,
  ).length;

  const pendingCount = vacancyApplications.filter(
    (a) => a.screening === 'Not Started' && simulatedScreenings[a.id] === undefined,
  ).length;

  const reviewCount = vacancyApplications.filter(
    (a) => a.screening === 'Requires Review' || a.status.toLowerCase().includes('review'),
  ).length;

  const requirementList = requirementSets[selectedVacancy] ?? [];

  const runDemoScreening = (application: ScreeningApplication) => {
    // UI demonstration only. This does not parse a resume or call an AI service.
    setSimulatedScreenings((current) => ({
      ...current,
      [application.id]: application.match ?? 0,
    }));
  };

  const saveHRDecision = (applicationId: string, decision: HRDecision) => {
    setDecisions((current) => ({
      ...current,
      [applicationId]: decision,
    }));
  };

  const getRequirementStatus = (skill: string, skills: string[]) => {
    const found = skills.some(
      (candidateSkill) => candidateSkill.toLowerCase() === skill.toLowerCase(),
    );
    return found ? 'Listed in profile' : 'Not identified';
  };

  return (
    <div className="ai-screening-page">
      <section className="screening-kpi-grid">
        <div className="screening-kpi">
          <span className="screening-kpi-icon purple"><FileSearch size={21} /></span>
          <div><small>Applications</small><strong>{vacancyApplications.length}</strong></div>
        </div>
        <div className="screening-kpi">
          <span className="screening-kpi-icon green"><CheckCircle2 size={21} /></span>
          <div><small>Screening completed</small><strong>{completedCount}</strong></div>
        </div>
        <div className="screening-kpi">
          <span className="screening-kpi-icon orange"><Clock3 size={21} /></span>
          <div><small>Awaiting screening</small><strong>{pendingCount}</strong></div>
        </div>
        <div className="screening-kpi">
          <span className="screening-kpi-icon blue"><UserCheck size={21} /></span>
          <div><small>HR attention</small><strong>{reviewCount}</strong></div>
        </div>
      </section>

      <section className="panel screening-workspace">
        <div className="screening-workspace-heading">
          <div>
            <h2>Screening Workspace</h2>
            <p>Select a vacancy to review its applications against the relevant requirements.</p>
          </div>
          <span className="demo-status"><span /> Demo environment</span>
        </div>

        <div className="screening-controls">
          <label className="screening-vacancy-select">
            <span>Selected vacancy</span>
            <select
              value={selectedVacancy}
              onChange={(e) => {
                setSelectedVacancy(e.target.value);
                setSelectedId(null);
              }}
            >
              {vacancyNames.map((vacancy) => (
                <option key={vacancy} value={vacancy}>{vacancy}</option>
              ))}
            </select>
          </label>

          <div className="screening-requirements">
            <strong>Approved requirements</strong>
            <div>
              {requirementList.length > 0
                ? requirementList.map((requirement) => (
                    <span className="requirement-chip" key={requirement}>{requirement}</span>
                  ))
                : <span className="screening-muted">No sample requirements configured for this vacancy.</span>}
            </div>
          </div>
        </div>

        <div className="screening-notice">
          <AlertCircle size={18} />
          <span>
            The displayed skills are illustrative extracted-profile data. A listed skill is
            not proof of competency. HR must verify it against the original resume and
            supporting evidence before making an assessment.
          </span>
        </div>

        <div className="screening-queue-heading">
          <div>
            <h3>Application queue</h3>
            <span>{filteredApplications.length} application(s) shown</span>
          </div>
          <div className="screening-queue-filters">
            <label className="screening-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search applicant..."
              />
            </label>
            <label className="screening-filter">
              <Filter size={15} />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All statuses</option>
                <option value="Not Started">Not started</option>
                <option value="Completed">Completed</option>
                <option value="Requires Review">Requires review</option>
                <option value="HR Review">HR review</option>
              </select>
            </label>
          </div>
        </div>

        <div className="screening-table-wrap">
          <table className="screening-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Experience</th>
                <th>Match score</th>
                <th>Screening status</th>
                <th>HR assessment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.map((application) => {
                const isSimulated = simulatedScreenings[application.id] !== undefined;
                const score = isSimulated
                  ? simulatedScreenings[application.id]
                  : application.match;

                return (
                  <tr key={application.id}>
                    <td>
                      <strong>{application.name}</strong>
                      <small>{application.id}</small>
                    </td>
                    <td>{application.experience}</td>
                    <td>
                      {score === null
                        ? <span className="screening-muted">Not available</span>
                        : <strong className={`screening-score ${score >= 85 ? 'high' : score >= 70 ? 'medium' : 'low'}`}>{score}%</strong>}
                    </td>
                    <td>
                      <span className={`screening-status ${
                        isSimulated || application.screening === 'Completed'
                          ? 'complete'
                          : application.screening === 'Requires Review'
                            ? 'attention'
                            : 'pending'
                      }`}>
                        {isSimulated ? 'Demo completed' : application.screening}
                      </span>
                    </td>
                    <td>
                      <span className="screening-hr-status">
                        {decisions[application.id] ?? 'Pending'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="screening-row-button"
                        onClick={() => setSelectedId(application.id)}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredApplications.length === 0 && (
                <tr><td colSpan={6} className="screening-empty">No applications match this vacancy and filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedApplication && (
        <div className="screening-detail-backdrop" onMouseDown={() => setSelectedId(null)}>
          <section
            className="screening-detail-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="screening-detail-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="screening-detail-header">
              <div>
                <span className="screening-detail-eyebrow">{selectedApplication.id}</span>
                <h2 id="screening-detail-title">{selectedApplication.name}</h2>
                <p>{selectedApplication.email}</p>
              </div>
              <button className="screening-close-button" onClick={() => setSelectedId(null)} aria-label="Close review">
                <X size={20} />
              </button>
            </div>

            <div className="screening-detail-meta">
              <div><small>Vacancy</small><strong>{selectedApplication.vacancy}</strong></div>
              <div><small>Business unit</small><strong>{selectedApplication.businessUnit}</strong></div>
              <div><small>Location</small><strong>{selectedApplication.location}</strong></div>
              <div><small>Experience</small><strong>{selectedApplication.experience}</strong></div>
            </div>

            <div className="screening-detail-section">
              <div className="screening-detail-section-heading">
                <h3>Requirement assessment</h3>
                <span>Profile data comparison</span>
              </div>
              {requirementList.length > 0 ? (
                <div className="screening-requirement-list">
                  {requirementList.map((requirement) => {
                    const status = getRequirementStatus(requirement, selectedApplication.skills);
                    return (
                      <div className="screening-requirement-row" key={requirement}>
                        <div><strong>{requirement}</strong><small>Required vacancy skill</small></div>
                        <span className={status === 'Listed in profile' ? 'found' : 'not-found'}>
                          {status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="screening-muted">No requirement list is configured for this vacancy.</p>
              )}
              <p className="screening-evidence-note">
                This prototype only checks whether a skill appears in the sample profile.
                It does not show resume quotations, validate proficiency, or confirm work history.
                Those checks require the original document and a future document-processing service.
              </p>
            </div>

            <div className="screening-detail-section">
              <h3>Applicant skills on record</h3>
              <div className="screening-skill-tags">
                {selectedApplication.skills.map((skill) => <span key={skill}>{skill}</span>)}
              </div>
            </div>

            <div className="screening-detail-section">
              <h3>HR assessment</h3>
              <label className="screening-hr-label">
                Assessment decision
                <select
                  value={decisions[selectedApplication.id] ?? 'Pending'}
                  onChange={(e) => saveHRDecision(
                    selectedApplication.id,
                    e.target.value as HRDecision,
                  )}
                >
                  <option>Pending</option>
                  <option>Proceed to HR Interview</option>
                  <option>Hold for Clarification</option>
                  <option>Not Proceeding</option>
                </select>
              </label>
              <label className="screening-hr-label">
                HR notes
                <textarea
                  rows={4}
                  value={notes[selectedApplication.id] ?? ''}
                  onChange={(e) => setNotes((current) => ({
                    ...current,
                    [selectedApplication.id]: e.target.value,
                  }))}
                  placeholder="Record evidence reviewed, gaps, questions, or follow-up actions..."
                />
              </label>
              <p className="screening-evidence-note">
                HR decisions and notes are held in local component state for this demo only.
                They are not saved to a database.
              </p>
            </div>

            <div className="screening-detail-actions">
              <button className="secondary-button" onClick={() => setSelectedId(null)}>Close</button>
              {selectedApplication.screening !== 'Completed' &&
                simulatedScreenings[selectedApplication.id] === undefined && (
                  <button
                    className="primary-button"
                    onClick={() => runDemoScreening(selectedApplication)}
                  >
                    <Sparkles size={16} /> Run demo screening
                  </button>
                )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
