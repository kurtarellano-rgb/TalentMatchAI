
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownUp,
  CheckCircle2,
  Clock3,
  FileSearch,
  FileText,
  Search,
  SlidersHorizontal,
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

type HRDecision =
  | 'Pending'
  | 'Proceed to HR Interview'
  | 'Hold for Clarification'
  | 'Not Proceeding';

type SortOption =
  | 'newest'
  | 'oldest'
  | 'highest-match'
  | 'lowest-match'
  | 'name';

const requirementSets: Record<string, string[]> = {
  'Backend Developer': ['Java', 'Spring Boot', 'PostgreSQL', 'REST API'],
  'Software QA Engineer': ['Selenium', 'Postman', 'SQL', 'Test Automation'],
  'JavaScript Developer': ['JavaScript', 'React', 'Node.js', 'REST API'],
  'Business Analyst': ['Requirements Analysis', 'Process Mapping', 'SQL'],
  'Technical Support Engineer': ['Windows', 'Microsoft 365', 'Networking'],
};

const normalize = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, ' ');

export default function AIScreening({ applications }: Props) {
  const vacancyNames = useMemo(
    () => [...new Set(applications.map((a) => a.vacancy))].sort(),
    [applications],
  );

  const businessUnits = useMemo(
    () => [...new Set(applications.map((a) => a.businessUnit).filter(Boolean))].sort(),
    [applications],
  );

  const locations = useMemo(
    () =>
      [...new Set(
        applications.map((a) => a.location || a.branch).filter(Boolean),
      )].sort(),
    [applications],
  );

  const [selectedVacancy, setSelectedVacancy] = useState(
    vacancyNames.includes('Backend Developer')
      ? 'Backend Developer'
      : vacancyNames[0] ?? '',
  );

  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [screeningFilter, setScreeningFilter] = useState('All');
  const [hrFilter, setHrFilter] = useState('All');
  const [businessUnitFilter, setBusinessUnitFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [experienceFilter, setExperienceFilter] = useState('All');
  const [matchFilter, setMatchFilter] = useState('All');
  const [skillFilter, setSkillFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<Record<string, HRDecision>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const vacancyApplications = useMemo(
    () => applications.filter((a) => a.vacancy === selectedVacancy),
    [applications, selectedVacancy],
  );

  const getHRDecision = (application: ScreeningApplication): HRDecision =>
    decisions[application.id] ?? 'Pending';

  const requiresHRAttention = (application: ScreeningApplication) =>
    application.screening === 'Completed' &&
    getHRDecision(application) === 'Pending';

  const completedCount = vacancyApplications.filter(
    (a) => a.screening === 'Completed',
  ).length;

  const pendingCount = vacancyApplications.filter(
    (a) => a.screening === 'Not Started',
  ).length;

  const reviewCount = vacancyApplications.filter(
    requiresHRAttention,
  ).length;

  const screeningExceptions = vacancyApplications.filter(
    (a) => a.screening === 'Requires Review' || a.screening === 'Failed',
  ).length;

  const filteredApplications = useMemo(() => {
    const query = normalize(search);
    const skillQuery = normalize(skillFilter);

    const filtered = vacancyApplications.filter((application) => {
      const searchableText = normalize([
        application.name,
        application.id,
        application.applicantId,
        application.email,
        application.skills.join(' '),
        application.vacancy,
        application.businessUnit,
      ].filter(Boolean).join(' '));

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesScreening =
        screeningFilter === 'All' ||
        application.screening === screeningFilter;

      const decision = getHRDecision(application);

      const matchesHR =
        hrFilter === 'All' ||
        (hrFilter === 'Awaiting HR Review' &&
          requiresHRAttention(application)) ||
        decision === hrFilter;

      const matchesBusinessUnit =
        businessUnitFilter === 'All' ||
        application.businessUnit === businessUnitFilter;

      const applicationLocation =
        application.location || application.branch;

      const matchesLocation =
        locationFilter === 'All' ||
        applicationLocation === locationFilter;

      const years = application.yearsExperience;

      const matchesExperience =
        experienceFilter === 'All' ||
        (experienceFilter === 'Less than 2 years' && years < 2) ||
        (experienceFilter === '2–4 years' && years >= 2 && years <= 4) ||
        (experienceFilter === '5–7 years' && years >= 5 && years <= 7) ||
        (experienceFilter === '8+ years' && years >= 8);

      const score = application.match;

      const matchesMatch =
        matchFilter === 'All' ||
        (matchFilter === '90% and above' && score !== null && score >= 90) ||
        (matchFilter === '80%–89%' && score !== null && score >= 80 && score < 90) ||
        (matchFilter === '70%–79%' && score !== null && score >= 70 && score < 80) ||
        (matchFilter === 'Below 70%' && score !== null && score < 70) ||
        (matchFilter === 'Not available' && score == null);

      const matchesSkill =
        !skillQuery ||
        application.skills.some((skill) =>
          normalize(skill).includes(skillQuery),
        );

      return (
        matchesSearch &&
        matchesScreening &&
        matchesHR &&
        matchesBusinessUnit &&
        matchesLocation &&
        matchesExperience &&
        matchesMatch &&
        matchesSkill
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.applied).getTime() - new Date(b.applied).getTime();
        case 'highest-match':
          return (b.match ?? -1) - (a.match ?? -1);
        case 'lowest-match':
          return (a.match ?? Infinity) - (b.match ?? Infinity);
        case 'name':
          return a.name.localeCompare(b.name);
        case 'newest':
        default:
          return new Date(b.applied).getTime() - new Date(a.applied).getTime();
      }
    });
  }, [
    vacancyApplications,
    search,
    skillFilter,
    screeningFilter,
    hrFilter,
    businessUnitFilter,
    locationFilter,
    experienceFilter,
    matchFilter,
    sortBy,
    decisions,
  ]);

  const selectedApplication =
    vacancyApplications.find((a) => a.id === selectedId) ?? null;

  const requirementList = requirementSets[selectedVacancy] ?? [];

  const activeFilterCount = [
    screeningFilter !== 'All',
    hrFilter !== 'All',
    businessUnitFilter !== 'All',
    locationFilter !== 'All',
    experienceFilter !== 'All',
    matchFilter !== 'All',
    skillFilter.trim() !== '',
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0 || search.trim() !== '';

  const clearFilters = () => {
    setSearch('');
    setScreeningFilter('All');
    setHrFilter('All');
    setBusinessUnitFilter('All');
    setLocationFilter('All');
    setExperienceFilter('All');
    setMatchFilter('All');
    setSkillFilter('');
  };

  const handleVacancyChange = (vacancy: string) => {
    setSelectedVacancy(vacancy);
    setSelectedId(null);
    clearFilters();
    setSortBy('newest');
  };

  const saveHRDecision = (
    applicationId: string,
    decision: HRDecision,
  ) => {
    setDecisions((current) => ({
      ...current,
      [applicationId]: decision,
    }));
  };

  const getRequirementStatus = (requirement: string, skills: string[]) =>
    skills.some((skill) => normalize(skill) === normalize(requirement))
      ? 'Listed in applicant profile'
      : 'Not identified in applicant profile';

  return (
    <div className="ai-screening-page">
      {/* SUMMARY CARDS */}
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
          <div><small>Awaiting HR review</small><strong>{reviewCount}</strong></div>
        </div>

        <div className="screening-kpi screening-kpi-exception">
          <span className="screening-kpi-icon orange"><AlertTriangle size={21} /></span>
          <div><small>Screening exceptions</small><strong>{screeningExceptions}</strong></div>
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

        {/* VACANCY CONTEXT */}
        <div className="screening-controls">
          <label className="screening-vacancy-select">
            <span>Selected vacancy</span>
            <select
              value={selectedVacancy}
              onChange={(e) => handleVacancyChange(e.target.value)}
            >
              {vacancyNames.map((vacancy) => (
                <option key={vacancy} value={vacancy}>{vacancy}</option>
              ))}
            </select>
          </label>

          <div className="screening-requirements">
            <strong>Vacancy requirements</strong>
            <div>
              {requirementList.length > 0
                ? requirementList.map((requirement) => (
                    <span className="requirement-chip" key={requirement}>
                      {requirement}
                    </span>
                  ))
                : <span className="screening-muted">No requirements configured for this vacancy.</span>}
            </div>
          </div>
        </div>

        {/* APPLICATION QUEUE */}
        <div className="screening-queue-heading">
          <div>
            <h3>Application queue</h3>
            <span>
              Showing {filteredApplications.length} of {vacancyApplications.length} applications
            </span>
          </div>
        </div>

        {/* SEARCH, FILTERS, AND SORT */}
        <div className="screening-filter-panel">
          <div className="screening-toolbar">
            <label className="screening-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search applicant, ID, email, or skill..."
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </label>

            <div className="screening-toolbar-actions">
              <button
                type="button"
                className={`screening-toolbar-button ${showFilters ? 'active' : ''}`}
                onClick={() => setShowFilters((current) => !current)}
                aria-expanded={showFilters}
              >
                <SlidersHorizontal size={15} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="screening-filter-count">{activeFilterCount}</span>
                )}
              </button>

              <label className="screening-sort-control">
                <ArrowDownUp size={15} />
                <span>Sort</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort applications"
                >
                  <option value="newest">Newest application</option>
                  <option value="oldest">Oldest application</option>
                  <option value="highest-match">Highest match score</option>
                  <option value="lowest-match">Lowest match score</option>
                  <option value="name">Applicant name</option>
                </select>
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="screening-clear-button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="screening-advanced-panel">
              <div className="screening-advanced-heading">
                <div>
                  <strong>Filter applications</strong>
                  <p>Combine criteria to narrow the application queue.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  aria-label="Close filters"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="screening-advanced-grid">
                <label>
                  Screening status
                  <select
                    value={screeningFilter}
                    onChange={(e) => setScreeningFilter(e.target.value)}
                  >
                    <option value="All">All screening statuses</option>
                    <option value="Not Started">Not started</option>
                    <option value="Completed">Completed</option>
                    <option value="Requires Review">Requires review</option>
                    <option value="Failed">Failed</option>
                  </select>
                </label>

                <label>
                  HR assessment
                  <select
                    value={hrFilter}
                    onChange={(e) => setHrFilter(e.target.value)}
                  >
                    <option value="All">All HR assessments</option>
                    <option value="Awaiting HR Review">Awaiting HR review</option>
                    <option value="Pending">Pending</option>
                    <option value="Proceed to HR Interview">Proceed to HR interview</option>
                    <option value="Hold for Clarification">Hold for clarification</option>
                    <option value="Not Proceeding">Not proceeding</option>
                  </select>
                </label>

                <label>
                  Business unit
                  <select
                    value={businessUnitFilter}
                    onChange={(e) => setBusinessUnitFilter(e.target.value)}
                  >
                    <option value="All">All business units</option>
                    {businessUnits.map((unit) => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Location
                  <select
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  >
                    <option value="All">All locations</option>
                    {locations.map((location) => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Experience
                  <select
                    value={experienceFilter}
                    onChange={(e) => setExperienceFilter(e.target.value)}
                  >
                    <option value="All">Any experience</option>
                    <option value="Less than 2 years">Less than 2 years</option>
                    <option value="2–4 years">2–4 years</option>
                    <option value="5–7 years">5–7 years</option>
                    <option value="8+ years">8+ years</option>
                  </select>
                </label>

                <label>
                  Match score
                  <select
                    value={matchFilter}
                    onChange={(e) => setMatchFilter(e.target.value)}
                  >
                    <option value="All">Any match score</option>
                    <option value="90% and above">90% and above</option>
                    <option value="80%–89%">80%–89%</option>
                    <option value="70%–79%">70%–79%</option>
                    <option value="Below 70%">Below 70%</option>
                    <option value="Not available">Not available</option>
                  </select>
                </label>

                <label className="screening-skill-filter">
                  Skill or qualification
                  <input
                    value={skillFilter}
                    onChange={(e) => setSkillFilter(e.target.value)}
                    placeholder="e.g. Java, SQL, React"
                  />
                </label>
              </div>

              {activeFilterCount > 0 && (
                <div className="screening-filter-footer">
                  <span>{activeFilterCount} active filter(s)</span>
                  <button type="button" onClick={clearFilters}>Clear all filters</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* APPLICATION TABLE */}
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
                const score = application.match;

                return (
                  <tr key={application.id}>
                    <td>
                      <strong>{application.name}</strong>
                      <small>{application.id}</small>
                    </td>
                    <td>{application.experience}</td>
                    <td>
                      {score == null
                        ? <span className="screening-muted">Not available</span>
                        : (
                          <strong className={`screening-score ${
                            score >= 85 ? 'high' : score >= 70 ? 'medium' : 'low'
                          }`}>
                            {score}%
                          </strong>
                        )}
                    </td>
                    <td>
                      <span className={`screening-status ${
                        application.screening === 'Completed'
                          ? 'complete'
                          : application.screening === 'Requires Review' ||
                              application.screening === 'Failed'
                            ? 'attention'
                            : 'pending'
                      }`}>
                        {application.screening}
                      </span>
                    </td>
                    <td>
                      <span className="screening-hr-status">
                        {getHRDecision(application)}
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
                <tr>
                  <td colSpan={6} className="screening-empty">
                    No applications match the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* APPLICANT REVIEW PANEL */}
      {selectedApplication && (
        <div
          className="screening-detail-backdrop"
          onMouseDown={() => setSelectedId(null)}
        >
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
              <button
                className="screening-close-button"
                onClick={() => setSelectedId(null)}
                aria-label="Close review"
              >
                <X size={20} />
              </button>
            </div>

            <div className="screening-detail-meta">
              <div><small>Vacancy</small><strong>{selectedApplication.vacancy}</strong></div>
              <div><small>Business unit</small><strong>{selectedApplication.businessUnit}</strong></div>
              <div><small>Location</small><strong>{selectedApplication.location || selectedApplication.branch}</strong></div>
              <div><small>Experience</small><strong>{selectedApplication.experience}</strong></div>
            </div>

            <div className="screening-detail-section">
              <div className="screening-detail-section-heading">
                <h3>Resume document</h3>
                <span>Google Drive integration pending</span>
              </div>
              <div className="screening-requirement-row">
                <div>
                  <strong>
                    <FileText size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 7 }} />
                    Original resume
                  </strong>
                  <small>Resume retrieval will use the application's associated document reference.</small>
                </div>
                <span className="not-found">Not connected</span>
              </div>
              <button className="secondary-button" type="button" disabled>
                Open original resume
              </button>
            </div>

            <div className="screening-detail-section">
              <div className="screening-detail-section-heading">
                <h3>Requirement assessment</h3>
                <span>Applicant profile comparison</span>
              </div>

              {requirementList.length > 0 ? (
                <div className="screening-requirement-list">
                  {requirementList.map((requirement) => {
                    const status = getRequirementStatus(
                      requirement,
                      selectedApplication.skills,
                    );
                    const found = status === 'Listed in applicant profile';

                    return (
                      <div className="screening-requirement-row" key={requirement}>
                        <div>
                          <strong>{requirement}</strong>
                          <small>Vacancy requirement</small>
                        </div>
                        <span className={found ? 'found' : 'not-found'}>
                          {status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="screening-muted">No requirements configured for this vacancy.</p>
              )}
              <p className="screening-evidence-note">
                A listed skill is not proof of competency. HR should verify the
                qualification against the original resume and supporting evidence.
              </p>
            </div>

            <div className="screening-detail-section">
              <h3>Applicant skills on record</h3>
              <div className="screening-skill-tags">
                {selectedApplication.skills.length > 0
                  ? selectedApplication.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))
                  : <span className="screening-muted">No skills recorded.</span>}
              </div>
            </div>

            <div className="screening-detail-section">
              <h3>HR assessment</h3>

              <label className="screening-hr-label">
                Assessment decision
                <select
                  value={getHRDecision(selectedApplication)}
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
                HR decisions and notes are held in local component state and
                are not yet saved to the database.
              </p>
            </div>

            <div className="screening-detail-actions">
              <button
                className="secondary-button"
                onClick={() => setSelectedId(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
