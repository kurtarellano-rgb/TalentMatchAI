
import { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FileSearch,
  Filter,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';

type ReportApplication = {
  id: string;
  applicantId: string;
  name: string;
  vacancy: string;
  businessUnit: string;
  match: number | null;
  screening: string;
  status: string;
  appliedSort: string;
  location?: string;
  branch?: string;
  experience?: string;
  yearsExperience?: number;
  seniority?: string;
};

type Props = {
  applications: ReportApplication[];
};

type Period = '30' | '90' | '180' | 'all';

function ReportsAnalytics({ applications }: Props) {
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState<Period>('30');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [businessUnit, setBusinessUnit] = useState('All business units');
  const [vacancy, setVacancy] = useState('All vacancies');
  const [screeningStatus, setScreeningStatus] = useState('All screening statuses');
  const [hrStatus, setHrStatus] = useState('All HR statuses');
  const [matchRange, setMatchRange] = useState('Any match score');
  const [experienceRange, setExperienceRange] = useState('Any experience');
  const [location, setLocation] = useState('All locations');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const businessUnits = useMemo(
    () => [...new Set(applications.map((item) => item.businessUnit))].sort(),
    [applications],
  );

  const vacancies = useMemo(
    () => [...new Set(applications.map((item) => item.vacancy))].sort(),
    [applications],
  );

  const locations = useMemo(
    () =>
      [...new Set(
        applications
          .map((item) => item.location || item.branch || '')
          .filter(Boolean),
      )].sort(),
    [applications],
  );

  const screeningStatuses = useMemo(
    () => [...new Set(applications.map((item) => item.screening))].sort(),
    [applications],
  );

  const hrStatuses = useMemo(
    () => [...new Set(applications.map((item) => item.status))].sort(),
    [applications],
  );

  const filteredApplications = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now);

    if (period !== 'all') {
      cutoff.setDate(cutoff.getDate() - Number(period));
    }

    const query = search.trim().toLowerCase();

    return applications.filter((item) => {
      const searchableText = [
        item.name,
        item.id,
        item.applicantId,
        item.vacancy,
        item.businessUnit,
        item.location,
        item.branch,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesBusiness =
        businessUnit === 'All business units' ||
        item.businessUnit === businessUnit;

      const matchesVacancy =
        vacancy === 'All vacancies' || item.vacancy === vacancy;

      const matchesScreening =
        screeningStatus === 'All screening statuses' ||
        item.screening === screeningStatus;

      const matchesHR =
        hrStatus === 'All HR statuses' || item.status === hrStatus;

      const applicationDate = new Date(`${item.appliedSort}T00:00:00`);

      const matchesPeriod =
        period === 'all' || applicationDate >= cutoff;

      const matchesStartDate =
        !startDate || applicationDate >= new Date(`${startDate}T00:00:00`);

      const matchesEndDate =
        !endDate || applicationDate <= new Date(`${endDate}T23:59:59`);

      const score = item.match;

      const matchesScore =
        matchRange === 'Any match score' ||
        (matchRange === '90% and above' && score !== null && score >= 90) ||
        (matchRange === '80%–89%' && score !== null && score >= 80 && score < 90) ||
        (matchRange === '70%–79%' && score !== null && score >= 70 && score < 80) ||
        (matchRange === 'Below 70%' && score !== null && score < 70) ||
        (matchRange === 'Not available' && score === null);

      const years =
        item.yearsExperience ??
        (item.experience
          ? Number.parseFloat(item.experience)
          : Number.NaN);

      const matchesExperience =
        experienceRange === 'Any experience' ||
        (experienceRange === 'Less than 2 years' && years < 2) ||
        (experienceRange === '2–4 years' && years >= 2 && years <= 4) ||
        (experienceRange === '5–7 years' && years >= 5 && years <= 7) ||
        (experienceRange === '8+ years' && years >= 8);

      const itemLocation = item.location || item.branch || '';

      const matchesLocation =
        location === 'All locations' || itemLocation === location;

      return (
        matchesSearch &&
        matchesBusiness &&
        matchesVacancy &&
        matchesScreening &&
        matchesHR &&
        matchesPeriod &&
        matchesStartDate &&
        matchesEndDate &&
        matchesScore &&
        matchesExperience &&
        matchesLocation
      );
    });
  }, [
    applications,
    search,
    period,
    startDate,
    endDate,
    businessUnit,
    vacancy,
    screeningStatus,
    hrStatus,
    matchRange,
    experienceRange,
    location,
  ]);

  const uniqueApplicants = new Set(
    filteredApplications.map((item) => item.applicantId),
  ).size;

  const completedScreenings = filteredApplications.filter(
    (item) => item.screening === 'Completed',
  ).length;

  const pendingScreenings = filteredApplications.filter(
    (item) => item.screening === 'Not Started',
  ).length;

  const screeningExceptions = filteredApplications.filter(
    (item) => item.screening === 'Requires Review',
  ).length;

  const awaitingHRReview = filteredApplications.filter(
    (item) =>
      item.status === 'For HR Review' ||
      item.status === 'Under Review',
  ).length;

  const scoredApplications = filteredApplications.filter(
    (item) => item.match !== null,
  );

  const averageMatch = scoredApplications.length
    ? scoredApplications.reduce(
        (total, item) => total + (item.match ?? 0),
        0,
      ) / scoredApplications.length
    : null;

  const vacancyPerformance = useMemo(() => {
    const grouped = new Map<
      string,
      {
        vacancy: string;
        businessUnit: string;
        applications: number;
        completed: number;
        awaitingHR: number;
        scores: number[];
      }
    >();

    filteredApplications.forEach((item) => {
      const existing = grouped.get(item.vacancy);

      if (existing) {
        existing.applications += 1;
        if (item.screening === 'Completed') existing.completed += 1;
        if (
          item.status === 'For HR Review' ||
          item.status === 'Under Review'
        ) {
          existing.awaitingHR += 1;
        }
        if (item.match !== null) existing.scores.push(item.match);
      } else {
        grouped.set(item.vacancy, {
          vacancy: item.vacancy,
          businessUnit: item.businessUnit,
          applications: 1,
          completed: item.screening === 'Completed' ? 1 : 0,
          awaitingHR:
            item.status === 'For HR Review' ||
            item.status === 'Under Review'
              ? 1
              : 0,
          scores: item.match === null ? [] : [item.match],
        });
      }
    });

    return [...grouped.values()].sort(
      (a, b) => b.applications - a.applications,
    );
  }, [filteredApplications]);

  const screeningBreakdown = [
    {
      label: 'Completed',
      count: completedScreenings,
      className: 'ra-status-completed',
    },
    {
      label: 'Not started',
      count: pendingScreenings,
      className: 'ra-status-pending',
    },
    {
      label: 'Requires review',
      count: screeningExceptions,
      className: 'ra-status-review',
    },
  ];

  const maxVacancyApplications = Math.max(
    1,
    ...vacancyPerformance.map((item) => item.applications),
  );

  const trendData = useMemo(() => {
    const grouped = new Map<string, { date: string; count: number }>();

    filteredApplications.forEach((item) => {
      const date = new Date(`${item.appliedSort}T00:00:00`);
      const key = item.appliedSort;
      const label = date.toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
      });

      const existing = grouped.get(key);

      grouped.set(key, {
        date: label,
        count: (existing?.count ?? 0) + 1,
      });
    });

    return [...grouped.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, value]) => value);
  }, [filteredApplications]);

  const exportCSV = () => {
    const headers = [
      'Application ID',
      'Applicant ID',
      'Applicant Name',
      'Vacancy',
      'Business Unit',
      'Location',
      'Experience',
      'Screening Status',
      'HR Application Status',
      'Vacancy Match',
      'Application Date',
    ];

    const rows = filteredApplications.map((item) => [
      item.id,
      item.applicantId,
      item.name,
      item.vacancy,
      item.businessUnit,
      item.location || item.branch || 'Not available',
      item.experience || 'Not available',
      item.screening,
      item.status,
      item.match === null ? 'Not available' : `${item.match}%`,
      item.appliedSort,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kensai-recruitment-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch('');
    setPeriod('30');
    setStartDate('');
    setEndDate('');
    setBusinessUnit('All business units');
    setVacancy('All vacancies');
    setScreeningStatus('All screening statuses');
    setHrStatus('All HR statuses');
    setMatchRange('Any match score');
    setExperienceRange('Any experience');
    setLocation('All locations');
  };

  const activeFilterCount = [
    search !== '',
    period !== '30',
    startDate !== '',
    endDate !== '',
    businessUnit !== 'All business units',
    vacancy !== 'All vacancies',
    screeningStatus !== 'All screening statuses',
    hrStatus !== 'All HR statuses',
    matchRange !== 'Any match score',
    experienceRange !== 'Any experience',
    location !== 'All locations',
  ].filter(Boolean).length;

  return (
    <div className="reports-page">
      <section className="ra-toolbar">
        <div>
          <h2>Recruitment performance</h2>
          <p>
            Monitor application activity, screening progress, and HR workload.
          </p>
        </div>

        <button className="ra-export-button" onClick={exportCSV}>
          <ArrowDownToLine size={16} />
          Export CSV
        </button>
      </section>

      <section className="ra-filter-panel">
        <div className="ra-filter-main">
          <div className="ra-search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search applicant, application ID, vacancy..."
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as Period)}
            aria-label="Reporting period"
          >
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="180">Last 180 days</option>
            <option value="all">All available records</option>
          </select>

          <select
            value={businessUnit}
            onChange={(event) => setBusinessUnit(event.target.value)}
            aria-label="Business unit"
          >
            <option>All business units</option>
            {businessUnits.map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </select>

          <select
            value={vacancy}
            onChange={(event) => setVacancy(event.target.value)}
            aria-label="Vacancy"
          >
            <option>All vacancies</option>
            {vacancies.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <button
            className={`ra-advanced-button ${showAdvanced ? 'active' : ''}`}
            onClick={() => setShowAdvanced((current) => !current)}
            aria-expanded={showAdvanced}
          >
            <SlidersHorizontal size={16} />
            Advanced filters
            {activeFilterCount > 0 && (
              <span>{activeFilterCount}</span>
            )}
          </button>

          <button className="ra-reset-button" onClick={resetFilters}>
            Reset
          </button>
        </div>

        {showAdvanced && (
          <div className="ra-advanced-panel">
            <div className="ra-advanced-heading">
              <div>
                <strong>Advanced filters</strong>
                <p>Refine the report using application and screening criteria.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAdvanced(false)}
                aria-label="Close advanced filters"
              >
                <X size={17} />
              </button>
            </div>

            <div className="ra-advanced-grid">
              <label>
                Application date from
                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </label>

              <label>
                Application date to
                <input
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </label>

              <label>
                Screening status
                <select
                  value={screeningStatus}
                  onChange={(event) => setScreeningStatus(event.target.value)}
                >
                  <option>All screening statuses</option>
                  {screeningStatuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>

              <label>
                HR application status
                <select
                  value={hrStatus}
                  onChange={(event) => setHrStatus(event.target.value)}
                >
                  <option>All HR statuses</option>
                  {hrStatuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>

              <label>
                Vacancy match score
                <select
                  value={matchRange}
                  onChange={(event) => setMatchRange(event.target.value)}
                >
                  <option>Any match score</option>
                  <option>90% and above</option>
                  <option>80%–89%</option>
                  <option>70%–79%</option>
                  <option>Below 70%</option>
                  <option>Not available</option>
                </select>
              </label>

              <label>
                Experience
                <select
                  value={experienceRange}
                  onChange={(event) => setExperienceRange(event.target.value)}
                >
                  <option>Any experience</option>
                  <option>Less than 2 years</option>
                  <option>2–4 years</option>
                  <option>5–7 years</option>
                  <option>8+ years</option>
                </select>
              </label>

              <label>
                Location
                <select
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                >
                  <option>All locations</option>
                  {locations.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}

        <div className="ra-filter-summary">
          <span>
            <Filter size={13} />
            Showing <strong>{filteredApplications.length}</strong> of{' '}
            <strong>{applications.length}</strong> applications
          </span>
          {activeFilterCount > 0 && (
            <button onClick={resetFilters}>Clear all filters</button>
          )}
        </div>
      </section>

      <section className="ra-kpi-grid">
        <article className="ra-kpi-card">
          <span className="ra-kpi-icon blue">
            <BriefcaseBusiness size={20} />
          </span>
          <div>
            <span>Total applications</span>
            <strong>{filteredApplications.length}</strong>
            <small>Applications within selected filters</small>
          </div>
        </article>

        <article className="ra-kpi-card">
          <span className="ra-kpi-icon purple">
            <Users size={20} />
          </span>
          <div>
            <span>Unique applicants</span>
            <strong>{uniqueApplicants}</strong>
            <small>Distinct applicant profiles</small>
          </div>
        </article>

        <article className="ra-kpi-card">
          <span className="ra-kpi-icon green">
            <CheckCircle2 size={20} />
          </span>
          <div>
            <span>Screenings completed</span>
            <strong>{completedScreenings}</strong>
            <small>
              {filteredApplications.length
                ? `${((completedScreenings / filteredApplications.length) * 100).toFixed(1)}% of applications`
                : '0% of applications'}
            </small>
          </div>
        </article>

        <article className="ra-kpi-card">
          <span className="ra-kpi-icon amber">
            <Clock3 size={20} />
          </span>
          <div>
            <span>Awaiting HR review</span>
            <strong>{awaitingHRReview}</strong>
            <small>Under review or for HR review</small>
          </div>
        </article>
      </section>

      <section className="ra-main-grid">
        <article className="ra-panel ra-trend-panel">
          <div className="ra-panel-heading">
            <div>
              <h3>Application activity</h3>
              <p>Applications received by date</p>
            </div>
            <span className="ra-panel-total">
              {filteredApplications.length} applications
            </span>
          </div>

          {trendData.length > 0 ? (
            <div className="ra-trend-chart">
              {trendData.map((item) => {
                const maxCount = Math.max(
                  1,
                  ...trendData.map((entry) => entry.count),
                );

                return (
                  <div className="ra-trend-column" key={item.date}>
                    <strong>{item.count}</strong>
                    <div className="ra-trend-track">
                      <span
                        style={{
                          height: `${(item.count / maxCount) * 100}%`,
                        }}
                      />
                    </div>
                    <small>{item.date}</small>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="ra-empty-state">
              No application activity for the selected filters.
            </div>
          )}
        </article>

        <article className="ra-panel ra-screening-panel">
          <div className="ra-panel-heading">
            <div>
              <h3>Screening status</h3>
              <p>Current processing distribution</p>
            </div>
            <FileSearch size={19} />
          </div>

          <div className="ra-screening-total">
            <strong>{filteredApplications.length}</strong>
            <span>Total applications</span>
          </div>

          <div className="ra-status-list">
            {screeningBreakdown.map((item) => {
              const percentage = filteredApplications.length
                ? (item.count / filteredApplications.length) * 100
                : 0;

              return (
                <div className="ra-status-item" key={item.label}>
                  <div>
                    <span className={`ra-status-dot ${item.className}`} />
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </div>
                  <div className="ra-status-track">
                    <span
                      className={item.className}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="ra-panel ra-vacancy-panel">
        <div className="ra-panel-heading">
          <div>
            <h3>Vacancy performance</h3>
            <p>Application volume and screening progress by position</p>
          </div>
          <span className="ra-panel-total">
            {vacancyPerformance.length} vacancies
          </span>
        </div>

        <div className="ra-table-wrap">
          <table className="ra-table">
            <thead>
              <tr>
                <th>Vacancy</th>
                <th>Business unit</th>
                <th>Applications</th>
                <th>Screened</th>
                <th>Awaiting HR</th>
                <th>Average match</th>
              </tr>
            </thead>
            <tbody>
              {vacancyPerformance.map((item) => {
                const average = item.scores.length
                  ? item.scores.reduce((sum, score) => sum + score, 0) /
                    item.scores.length
                  : null;

                return (
                  <tr key={item.vacancy}>
                    <td><strong>{item.vacancy}</strong></td>
                    <td>{item.businessUnit}</td>
                    <td>
                      <div className="ra-volume-cell">
                        <strong>{item.applications}</strong>
                        <span className="ra-volume-track">
                          <span
                            style={{
                              width: `${
                                (item.applications /
                                  maxVacancyApplications) *
                                100
                              }%`,
                            }}
                          />
                        </span>
                      </div>
                    </td>
                    <td>{item.completed} / {item.applications}</td>
                    <td>{item.awaitingHR}</td>
                    <td>
                      {average === null
                        ? 'Not available'
                        : `${Math.round(average)}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {vacancyPerformance.length === 0 && (
            <div className="ra-empty-state">
              No vacancy records match the selected filters.
            </div>
          )}
        </div>
      </section>

      <section className="ra-insight-grid">
        <article className="ra-insight-card">
          <span className="ra-insight-label">Average vacancy match</span>
          <strong>
            {averageMatch === null
              ? 'Not available'
              : `${Math.round(averageMatch)}%`}
          </strong>
          <p>
            Calculated from {scoredApplications.length} applications with
            available match scores. Applications without a score are excluded.
          </p>
        </article>

        <article className="ra-insight-card">
          <span className="ra-insight-label">Screening exceptions</span>
          <strong>{screeningExceptions}</strong>
          <p>
            Applications with screening results that require further
            verification.
          </p>
        </article>

        <article className="ra-insight-card">
          <span className="ra-insight-label">Awaiting screening</span>
          <strong>{pendingScreenings}</strong>
          <p>
            Applications that have not yet completed the screening process.
          </p>
        </article>
      </section>

      <p className="ra-footnote">
        Match scores indicate alignment with vacancy requirements. They are
        not hiring probabilities or measures of recruitment success. HR
        remains responsible for applicant evaluation and decisions.
      </p>
    </div>
  );
}

export default ReportsAnalytics;
