
import { useState } from 'react';
import VacancyForm from './VacancyForm';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness,
  Check, CheckCircle2, ChevronDown, CircleHelp, Clock3, Eye,
  FileSearch, FileUp, Home, List, Menu, Plus, Search, Settings,
  Sparkles, Users, X, Zap, ChartNoAxesColumnIncreasing,
} from 'lucide-react';

type Page =
  | 'Dashboard'
  | 'Job Vacancies'
  | 'Applicants'
  | 'AI Screening'
  | 'Reports & Analytics'
  | 'Create Job Vacancy';

const navItems: { label: Page; icon: typeof Home }[] = [
  { label: 'Dashboard', icon: Home },
  { label: 'Job Vacancies', icon: BriefcaseBusiness },
  { label: 'Applicants', icon: Users },
  { label: 'AI Screening', icon: Sparkles },
  { label: 'Reports & Analytics', icon: ChartNoAxesColumnIncreasing },
];

const vacancies = [
  { role: 'Software QA Engineer', applicants: 48, progress: 75 },
  { role: 'Technical Support Engineer', applicants: 37, progress: 62 },
  { role: 'Backend Developer', applicants: 29, progress: 90 },
  { role: 'HR Associate', applicants: 18, progress: 56 },
  { role: 'IT Project Manager', applicants: 14, progress: 43 },
];

const activities = [
  { icon: Plus, tone: 'green', text: 'New application: Maria Santos — Software QA Engineer', time: '10 min ago' },
  { icon: Sparkles, tone: 'purple', text: 'AI screening completed: 12 applicants — Backend Developer', time: '28 min ago' },
  { icon: FileSearch, tone: 'blue', text: 'Document processing completed: 2 applicant resumes', time: '1 hr ago' },
  { icon: Check, tone: 'green', text: 'Status updated: Juan Dela Cruz — HR Review', time: '2 hr ago' },
];

function App() {
  const [page, setPage] = useState<Page>('Dashboard');
  const [mobileNav, setMobileNav] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [modal, setModal] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const goTo = (next: Page) => {
    setPage(next);
    setMobileNav(false);
  };

  const action = (name: string) => setModal(name);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><span /><span /><span /><span /></div>
          <span>Kens<b>AI</b></span>
          <button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close menu">
            <X size={19} />
          </button>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${page === label ? 'active' : ''}`}
              onClick={() => goTo(label)}
            >
              <Icon size={20} strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-help">
          <div className="help-heading">
            <CircleHelp size={21} />
            <strong>Need Help?</strong>
          </div>
          <p>View guides or contact support.</p>
          <button onClick={() => action('Support')}>Get Support</button>
        </div>
      </aside>

      {mobileNav && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileNav(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu">
            <Menu />
          </button>

          <div className="page-heading">
            <h1>{page}</h1>
            <p>{pageDescriptions[page]}</p>
          </div>

          <div className="top-actions">
            <div className="relative-wrap">
              <button
                className="icon-button notification-button"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
              >
                <Bell size={21} />
                <i />
              </button>

              {showNotifications && (
                <div className="dropdown notification-dropdown">
                  <strong>Notifications</strong>
                  <p><span className="dot purple-dot" /> 3 applicants are awaiting HR review.</p>
                  <p><span className="dot green-dot" /> Resume processing completed.</p>
                  <p><span className="dot blue-dot" /> 2 possible duplicate records found.</p>
                </div>
              )}
            </div>

            <button className="icon-button" onClick={() => action('Help Center')} aria-label="Help">
              <CircleHelp size={22} />
            </button>

            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setShowProfile(!showProfile)}>
                <span className="avatar">HR</span>
                <span className="profile-name">HR User</span>
                <ChevronDown size={17} />
              </button>

              {showProfile && (
                <div className="dropdown profile-dropdown">
                  <strong>HR User</strong>
                  <span>Recruitment Administrator</span>
                  <button onClick={() => action('Account Settings')}>
                    <Settings size={15} /> Account settings
                  </button>
                  <button onClick={() => action('Sign out')}>Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {page === 'Dashboard' ? (
          <div className="dashboard-content">
            <section className="kpi-grid">
              <KpiCard
                icon={Users}
                tone="purple"
                label="Total Applicants"
                value="248"
                change="+12%"
                direction="up"
                detail="vs. last 30 days"
                onClick={() => goTo('Applicants')}
              />
              <KpiCard
                icon={BriefcaseBusiness}
                tone="purple"
                label="Active Vacancies"
                value="12"
                change="+20%"
                direction="up"
                detail="vs. last 30 days"
                onClick={() => goTo('Job Vacancies')}
              />
              <KpiCard
                icon={CheckCircle2}
                tone="green"
                label="Applicants Reviewed"
                value="64"
                change="+18%"
                direction="up"
                detail="vs. last 30 days"
                onClick={() => goTo('Applicants')}
              />
              <KpiCard
                icon={Clock3}
                tone="red"
                label="Pending HR Review"
                value="27"
                change="+35%"
                direction="down"
                detail="vs. last 30 days"
                onClick={() => goTo('Applicants')}
              />
            </section>

            <section className="middle-grid">
              <div className="panel vacancy-panel">
                <div className="panel-heading">
                  <h2>Vacancy Performance</h2>
                  <button className="text-link" onClick={() => goTo('Job Vacancies')}>
                    View All <ArrowRight size={16} />
                  </button>
                </div>

                <div className="vacancy-table">
                  <div className="table-head">
                    <span>Position</span>
                    <span>Applicants</span>
                    <span>Screening Progress</span>
                  </div>

                  {vacancies.map((v) => (
                    <button
                      className="vacancy-row"
                      key={v.role}
                      onClick={() => {
                        setQuery(v.role);
                        goTo('Job Vacancies');
                      }}
                    >
                      <span className="role-name">{v.role}</span>
                      <span className="applicant-count">{v.applicants}</span>
                      <span className="progress-cell">
                        <span className="progress-track">
                          <span style={{ width: `${v.progress}%` }} />
                        </span>
                        <b>{v.progress}%</b>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="panel screening-panel">
                <div className="panel-heading">
                  <h2><Sparkles size={21} /> AI Screening Summary</h2>
                </div>
                <div className="summary-list">
                  <SummaryRow
                    icon={Check}
                    tone="green"
                    label="Screenings Completed"
                    value="221"
                    onClick={() => goTo('AI Screening')}
                  />
                  <SummaryRow
                    icon={Eye}
                    tone="purple"
                    label="Candidates for HR Review"
                    value="27"
                    onClick={() => goTo('Applicants')}
                  />
                  <SummaryRow
                    icon={FileSearch}
                    tone="blue"
                    label="Documents Requiring Review"
                    value="12"
                    onClick={() => goTo('AI Screening')}
                  />
                </div>
              </div>

              <div className="panel quick-panel">
                <div className="panel-heading">
                  <h2><Zap size={20} fill="currentColor" /> Quick Actions</h2>
                </div>
                <div className="quick-actions">
                  <button className="quick-primary" onClick={() => goTo('Create Job Vacancy')}>
                    <Plus size={20} /> Create Job Vacancy
                  </button>
                  <button onClick={() => goTo('Applicants')}>
                    <FileUp size={19} /> Upload Resumes
                  </button>
                  <button onClick={() => goTo('Applicants')}>
                    <Users size={19} /> Review Applicants
                  </button>
                  <button onClick={() => goTo('AI Screening')}>
                    <FileSearch size={19} /> Review Processing Queue
                  </button>
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel rediscovery-panel">
                <div className="panel-heading">
                  <h2><FileSearch size={21} /> Document Processing Status</h2>
                </div>
                <div className="rediscovery-content">
                  <div className="rediscovery-total">
                    <strong>12</strong>
                    <p>Documents requiring HR verification</p>
                    <button onClick={() => goTo('AI Screening')}>
                      Review Queue <ArrowRight size={16} />
                    </button>
                  </div>
                  <div className="suggested-matches">
                    <h3>Processing Overview</h3>
                    <div className="match-row">
                      <span className="match-person"><CheckCircle2 size={15} /></span>
                      <span><b>221</b> documents processed</span>
                    </div>
                    <div className="match-row">
                      <span className="match-person"><Clock3 size={15} /></span>
                      <span><b>12</b> documents requiring review</span>
                    </div>
                    <div className="match-row">
                      <span className="match-person"><FileSearch size={15} /></span>
                      <span><b>5</b> documents awaiting processing</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="panel activity-panel">
                <div className="panel-heading">
                  <h2><List size={21} /> Recent Activities</h2>
                  <button className="text-link" onClick={() => action('All Activities')}>
                    View All <ArrowRight size={16} />
                  </button>
                </div>
                <div className="activity-list">
                  {activities.map(({ icon: Icon, tone, text, time }) => (
                    <div className="activity-row" key={text}>
                      <span className={`activity-icon ${tone}`}>
                        <Icon size={17} />
                      </span>
                      <span className="activity-text">{text}</span>
                      <time>{time}</time>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <p className="demo-note">
              Dashboard figures are sample data for demonstration purposes.
            </p>
          </div>
        ) : (
          page === 'Create Job Vacancy' ? (
            <VacancyForm onCancel={() => goTo('Job Vacancies')} />
          ) : (
          <PagePlaceholder
            page={page}
            query={query}
            setQuery={setQuery}
            onAction={action}
            onCreateVacancy={() => goTo('Create Job Vacancy')}
          />
          )
        )}
      </main>

      {modal && <Modal title={modal} onClose={() => setModal(null)} />}
    </div>
  );
}

const pageDescriptions: Record<Page, string> = {
  Dashboard: "Overview of recruitment activities and screening performance.",
  "Job Vacancies": "Manage job vacancies and resource requirements.",
  "Create Job Vacancy": "Create and configure a new job vacancy using the Resource Requisition Form.",
  Applicants: "Manage vacancy applications and centralized applicant profiles.",
  "AI Screening": "Review AI-assisted resume analysis and candidate matching.",
  "Reports & Analytics": "View recruitment and screening reports.",
};

function KpiCard({
  icon: Icon,
  tone,
  label,
  value,
  change,
  direction,
  detail,
  onClick,
}: {
  icon: typeof Users;
  tone: string;
  label: string;
  value: string;
  change: string;
  direction: 'up' | 'down';
  detail: string;
  onClick: () => void;
}) {
  return (
    <button className="kpi-card" onClick={onClick}>
      <span className={`kpi-icon ${tone}`}><Icon size={27} /></span>
      <span className="kpi-info">
        <span className="kpi-label">{label}</span>
        <strong>{value}</strong>
        <span className="kpi-detail">
          <b className={direction === 'up' ? 'positive' : 'negative'}>
            {direction === 'up' ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
            {' '}{change}
          </b>
          <span>{detail}</span>
        </span>
      </span>
    </button>
  );
}

function SummaryRow({
  icon: Icon,
  tone,
  label,
  value,
  onClick,
}: {
  icon: typeof Check;
  tone: string;
  label: string;
  value: string;
  onClick: () => void;
}) {
  return (
    <button className="summary-row" onClick={onClick}>
      <span className={`summary-icon ${tone}`}><Icon size={20} /></span>
      <span>{label}</span>
      <strong>{value}</strong>
    </button>
  );
}

type ApplicationRecord = {
  id: string; applicantId: string; name: string; email: string; vacancy: string;
  businessUnit: string; location: string; experience: string; skills: string[];
  match: number | null; screening: string; status: string; applied: string;
};

const applicationRecords: ApplicationRecord[] = [
  { id: 'APP-2026-0148', applicantId: 'CAN-0091', name: 'Miguel Santos', email: 'miguel.santos@example.com', vacancy: 'Backend Developer', businessUnit: 'Technology', location: 'Cebu', experience: '4 years', skills: ['Java', 'Spring Boot', 'PostgreSQL', 'REST API'], match: 94, screening: 'Completed', status: 'For HR Review', applied: '18 Dec 2026' },
  { id: 'APP-2026-0147', applicantId: 'CAN-0088', name: 'Angela Reyes', email: 'angela.reyes@example.com', vacancy: 'Software QA Engineer', businessUnit: 'Quality Engineering', location: 'Cebu', experience: '3 years', skills: ['Selenium', 'Postman', 'SQL', 'Test Automation'], match: 88, screening: 'Completed', status: 'Under Review', applied: '17 Dec 2026' },
  { id: 'APP-2026-0146', applicantId: 'CAN-0094', name: 'Carlo Mendoza', email: 'carlo.mendoza@example.com', vacancy: 'JavaScript Developer', businessUnit: 'Digital Solutions', location: 'Makati', experience: '2 years', skills: ['JavaScript', 'React', 'HTML', 'CSS'], match: 76, screening: 'Completed', status: 'For HR Review', applied: '17 Dec 2026' },
  { id: 'APP-2026-0145', applicantId: 'CAN-0082', name: 'Patricia Garcia', email: 'patricia.garcia@example.com', vacancy: 'Business Analyst', businessUnit: 'Business Solutions', location: 'Makati', experience: '5 years', skills: ['Requirements Analysis', ' process Mapping', 'SQL'], match: null, screening: 'Not Started', status: 'New', applied: '16 Dec 2026' },
  { id: 'APP-2026-0144', applicantId: 'CAN-0079', name: 'Mark Villanueva', email: 'mark.villanueva@example.com', vacancy: 'Technical Support Engineer', businessUnit: 'IT Operations', location: 'Cebu', experience: '3 years', skills: ['Windows', 'Microsoft 365', 'Networking'], match: 82, screening: 'Completed', status: 'Shortlisted', applied: '15 Dec 2026' },
  { id: 'APP-2026-0143', applicantId: 'CAN-0091', name: 'Miguel Santos', email: 'miguel.santos@example.com', vacancy: 'JavaScript Developer', businessUnit: 'Digital Solutions', location: 'Makati', experience: '4 years', skills: ['JavaScript', 'React', 'Node.js', 'REST API'], match: 89, screening: 'Completed', status: 'Under Review', applied: '12 Dec 2026' },
  { id: 'APP-2026-0142', applicantId: 'CAN-0075', name: 'Danica Flores', email: 'danica.flores@example.com', vacancy: 'Software QA Engineer', businessUnit: 'Quality Engineering', location: 'Cebu', experience: '2 years', skills: ['Manual Testing', 'Jira', 'SQL'], match: 68, screening: 'Requires Review', status: 'For HR Review', applied: '11 Dec 2026' },
  { id: 'APP-2026-0141', applicantId: 'CAN-0068', name: 'Rafael Lim', email: 'rafael.lim@example.com', vacancy: 'Backend Developer', businessUnit: 'Technology', location: 'Makati', experience: '6 years', skills: ['Java', 'Microservices', 'Docker', 'AWS'], match: 96, screening: 'Completed', status: 'Shortlisted', applied: '10 Dec 2026' },
];

const vacancyOptions = [
  'Backend Developer — Technology (Cebu)',
  'Software QA Engineer — Quality Engineering (Cebu)',
  'JavaScript Developer — Digital Solutions (Makati)',
  'Business Analyst — Business Solutions (Makati)',
  'Technical Support Engineer — IT Operations (Cebu)',
];

function PagePlaceholder({
  page, query, setQuery, onAction, onCreateVacancy,
}: {
  page: Page; query: string; setQuery: (v: string) => void;
  onAction: (v: string) => void; onCreateVacancy: () => void;
}) {
  const [filter, setFilter] = useState('All');
  const [vacancyFilter, setVacancyFilter] = useState('All vacancies');
  const [applicantView, setApplicantView] = useState<'applications' | 'database'>('applications');
  const [selected, setSelected] = useState<ApplicationRecord | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadVacancy, setUploadVacancy] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploadReviewed, setUploadReviewed] = useState(false);
  const isVacancies = page === 'Job Vacancies';
  const isScreening = page === 'AI Screening';
  const isApplicants = page === 'Applicants';
  const isApplicantDatabase = isApplicants && applicantView === 'database';

  const filteredApplications = applicationRecords.filter(a => {
    const matchesQuery = [a.name, a.email, a.vacancy, a.businessUnit, a.location, a.skills.join(' '), a.id].join(' ').toLowerCase().includes(query.toLowerCase());
    const matchesStatus = filter === 'All' || (filter === 'Screened' ? a.screening === 'Completed' : filter === 'Not Screened' ? a.screening === 'Not Started' : filter === 'Requires Review' ? a.screening === 'Requires Review' : a.status === filter);
    const matchesVacancy = vacancyFilter === 'All vacancies' || a.vacancy === vacancyFilter;
    return matchesQuery && matchesStatus && matchesVacancy;
  });
  const profiles = Array.from(new Map(applicationRecords.map(a => [a.applicantId, a])).values()).filter(a => [a.name, a.email, a.skills.join(' '), a.location].join(' ').toLowerCase().includes(query.toLowerCase()));

  const statusClass = (status: string) => status.toLowerCase().includes('short') ? 'shortlisted' : status.toLowerCase().includes('review') ? 'review' : status.toLowerCase().includes('new') ? 'new' : 'active-status';

  return (
    <div className="placeholder-page">
      {isApplicants && <div className="applicant-view-tabs" role="tablist" aria-label="Applicant views">
        <button type="button" role="tab" aria-selected={applicantView === 'applications'} className={`applicant-view-tab ${applicantView === 'applications' ? 'active' : ''}`} onClick={() => { setApplicantView('applications'); setFilter('All'); }}><BriefcaseBusiness size={17} />All Applications <span className="tab-count">8</span></button>
        <button type="button" role="tab" aria-selected={applicantView === 'database'} className={`applicant-view-tab ${applicantView === 'database' ? 'active' : ''}`} onClick={() => { setApplicantView('database'); setFilter('All'); }}><Users size={17} />Applicant Database <span className="tab-count">7</span></button>
      </div>}

      {isApplicants && <div className="applicant-kpis">
        <div><span>Total applications</span><strong>8</strong><small>Across 5 vacancies</small></div>
        <div><span>For HR review</span><strong>3</strong><small>Require recruiter attention</small></div>
        <div><span>Screened</span><strong>7</strong><small>AI screening completed or flagged</small></div>
        <div><span>Unique applicants</span><strong>7</strong><small>One profile has 2 applications</small></div>
      </div>}

      <div className="page-toolbar applicant-toolbar">
        <div className="search-box"><Search size={18} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder={isVacancies ? 'Search vacancies...' : isApplicantDatabase ? 'Search by name, email, or skill...' : isApplicants ? 'Search applicant, vacancy, skill, or application ID...' : 'Search records...'} /></div>
        <div className="toolbar-actions">
          {isApplicants && !isApplicantDatabase && <select aria-label="Filter by vacancy" value={vacancyFilter} onChange={e => setVacancyFilter(e.target.value)}><option>All vacancies</option>{[...new Set(applicationRecords.map(a => a.vacancy))].map(v => <option key={v}>{v}</option>)}</select>}
          <select aria-label="Filter records" value={filter} onChange={e => setFilter(e.target.value)}>
            <option>All</option>{isApplicants ? <><option>New</option><option>Under Review</option><option>For HR Review</option><option>Shortlisted</option><option>Screened</option><option>Not Screened</option><option>Requires Review</option></> : <><option>In Progress</option><option>For Review</option><option>Completed</option></>}
          </select>
          <button className="primary-button" onClick={() => isVacancies ? onCreateVacancy() : isApplicants ? (setUploadOpen(true), setUploadReviewed(false)) : onAction(isScreening ? 'Start Screening' : 'Upload Resumes')}><Plus size={17} />{isVacancies ? 'Create Vacancy' : isApplicants ? 'Upload Resumes' : isScreening ? 'Start Screening' : 'Upload Resumes'}</button>
        </div>
      </div>

      <div className="panel placeholder-panel applicant-table-panel">
        <div className="panel-heading"><h2>{isVacancies ? 'Open Vacancies' : isScreening ? 'Screening Queue' : isApplicantDatabase ? 'Centralized Applicant Profiles' : isApplicants ? 'All Applications' : page}</h2><span className="record-count">{isApplicantDatabase ? profiles.length : isApplicants ? filteredApplications.length : 3} records shown · Demo data</span></div>
        {isApplicants && isApplicantDatabase && <div className="notice applicant-database-notice"><Users size={18} />A profile represents one person. Each vacancy submission is maintained as a separate application with its own screening result and HR status.</div>}
        {isScreening && <div className="notice"><Sparkles size={18} />AI screening compares extracted applicant information against approved RRF requirements. Matching scores support HR review and do not make hiring decisions.</div>}

        {isApplicants && !isApplicantDatabase && <div className="data-table applicant-data-table">
          <div className="data-head"><span>Applicant</span><span>Vacancy / Business Unit</span><span>Experience</span><span>AI Match</span><span>Screening / HR Status</span><span>Action</span></div>
          {filteredApplications.map(a => <div className="data-row application-data-row" key={a.id}>
            <span className="applicant-identity"><strong>{a.name}</strong><small>{a.id} · {a.applied}</small></span>
            <span className="vacancy-cell"><strong>{a.vacancy}</strong><small>{a.businessUnit} · {a.location}</small></span>
            <span>{a.experience}</span>
            <span>{a.match === null ? <em className="score-pending">Not scored</em> : <strong className={`match-score ${a.match >= 85 ? 'high' : a.match >= 70 ? 'medium' : 'low'}`}>{a.match}%</strong>}</span>
            <span className="status-stack"><em className={`status-pill ${a.screening === 'Completed' ? 'active-status' : 'review'}`}>{a.screening}</em><em className={`status-pill ${statusClass(a.status)}`}>{a.status}</em></span>
            <button className="row-action" onClick={() => setSelected(a)}>View details <ArrowRight size={14} /></button>
          </div>)}
          {filteredApplications.length === 0 && <div className="empty-state">No applications match the selected search and filters.</div>}
        </div>}

        {isApplicants && isApplicantDatabase && <div className="data-table applicant-data-table profile-data-table">
          <div className="data-head"><span>Applicant profile</span><span>Location / Experience</span><span>Key skills</span><span>Applications</span><span>Latest activity</span><span>Action</span></div>
          {profiles.map(a => { const personApps = applicationRecords.filter(x => x.applicantId === a.applicantId); return <div className="data-row application-data-row" key={a.applicantId}>
            <span className="applicant-identity"><strong>{a.name}</strong><small>{a.email} · {a.applicantId}</small></span>
            <span className="vacancy-cell"><strong>{a.location}</strong><small>{a.experience} experience</small></span>
            <span className="skill-list">{a.skills.slice(0, 3).map(skill => <i key={skill}>{skill}</i>)}</span>
            <span><strong>{personApps.length}</strong></span>
            <span className="vacancy-cell"><strong>{personApps[0].applied}</strong><small>{personApps[0].vacancy}</small></span>
            <button className="row-action" onClick={() => setSelected(personApps[0])}>View profile <ArrowRight size={14} /></button>
          </div>; })}
          {profiles.length === 0 && <div className="empty-state">No applicant profiles match your search.</div>}
        </div>}

        {!isApplicants && <div className="data-table"><div className="data-head"><span>{isVacancies ? 'Position' : 'Record'}</span><span>Related information</span><span>Status</span><span>Action</span></div>{(isVacancies ? ['Software QA Engineer', 'Technical Support Engineer', 'Backend Developer'] : ['Resume extraction', 'Requirement matching', 'HR verification']).map((r, i) => <div className="data-row" key={r}><strong>{r}</strong><span>{isVacancies ? `${[48, 37, 29][i]} applications · ${['Cebu', 'Cebu', 'Makati'][i]}` : ['7 completed today', '3 awaiting HR review', '2 documents flagged'][i]}</span><span><em className={`status-pill ${i === 1 ? 'review' : 'active-status'}`}>{isVacancies ? 'Open' : ['Completed', 'For Review', 'In Progress'][i]}</em></span><button className="row-action" onClick={() => onAction(`View ${r}`)}>View details <ArrowRight size={14} /></button></div>)}</div>}
      </div>
      <p className="demo-note">Illustrative sample records for frontend validation. No live applicant data or backend connection is used.</p>

      {selected && <div className="modal-backdrop" onMouseDown={() => setSelected(null)}><div className="modal applicant-detail-modal" onMouseDown={e => e.stopPropagation()}><div className="modal-heading"><div><span className="detail-eyebrow">{selected.id} · {selected.applicantId}</span><h2>{selected.name}</h2></div><button onClick={() => setSelected(null)} aria-label="Close"><X size={20}/></button></div><p className="detail-email">{selected.email} · {selected.location} · {selected.experience} experience</p><div className="detail-section"><h3>Application</h3><strong>{selected.vacancy}</strong><span>{selected.businessUnit} · Applied {selected.applied}</span></div><div className="detail-metrics"><div><small>AI match</small><strong>{selected.match === null ? 'Not scored' : `${selected.match}%`}</strong></div><div><small>Screening</small><strong>{selected.screening}</strong></div><div><small>HR status</small><strong>{selected.status}</strong></div></div><div className="detail-section"><h3>Extracted skills (illustrative)</h3><div className="detail-skills">{selected.skills.map(skill => <i key={skill}>{skill}</i>)}</div></div><div className="notice">Matching score is an illustrative screening aid. HR must verify the resume evidence and make all recruitment decisions.</div><div className="modal-footer"><button className="secondary-button" onClick={() => setSelected(null)}>Close</button></div></div></div>}

      {uploadOpen && <div className="modal-backdrop" onMouseDown={() => setUploadOpen(false)}><div className="modal upload-workflow-modal" onMouseDown={e => e.stopPropagation()}><div className="modal-heading"><div><span className="detail-eyebrow">APPLICANT INTAKE</span><h2>Upload Resumes</h2></div><button onClick={() => setUploadOpen(false)} aria-label="Close"><X size={20}/></button></div><p>Select the vacancy first so each resume can be screened against the correct approved requirements.</p><label className="field-label">Target vacancy <select value={uploadVacancy} onChange={e => { setUploadVacancy(e.target.value); setUploadReviewed(false); }}><option value="">Select a vacancy</option>{vacancyOptions.map(v => <option key={v} value={v}>{v}</option>)}</select></label><label className="upload-drop"><FileUp size={30}/><strong>Select applicant resumes</strong><span>PDF or DOCX · Multiple files supported · Frontend demo only</span><input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple onChange={e => { setFiles(Array.from(e.target.files || [])); setUploadReviewed(false); }}/></label>{files.length > 0 && <div className="selected-files"><strong>{files.length} file(s) selected</strong>{files.map((f, i) => <span key={`${f.name}-${i}`}><FileSearch size={14}/>{f.name}<small>{(f.size / 1024 / 1024).toFixed(2)} MB</small></span>)}</div>}{uploadReviewed && <div className="notice"><CheckCircle2 size={18}/>Demo validation complete. {files.length} file(s) are staged for {uploadVacancy.split(' — ')[0]}. No files have been uploaded or screened.</div>}<div className="modal-footer"><button className="secondary-button" onClick={() => setUploadOpen(false)}>Cancel</button><button className="primary-button" disabled={!uploadVacancy || files.length === 0} onClick={() => setUploadReviewed(true)}>Review upload</button></div></div></div>}
    </div>
  );
}

function Modal({ title, onClose }: { title: string; onClose: () => void }) {
  const isUpload = title.toLowerCase().includes('upload');

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-heading">
          <h2>{title}</h2>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        {isUpload ? (
          <>
            <p>Choose applicant documents to add to the processing queue.</p>
            <label className="upload-drop">
              <FileUp size={30} />
              <strong>Choose PDF or DOCX files</strong>
              <span>Multiple files can be selected. Files are not uploaded in this demo.</span>
              <input type="file" accept=".pdf,.doc,.docx" multiple />
            </label>
            <label className="field-label">
              Associate with vacancy
              <select>
                <option>Select a vacancy</option>
                <option>Software QA Engineer</option>
                <option>Technical Support Engineer</option>
                <option>Backend Developer</option>
              </select>
            </label>
          </>
        ) : (
          <p>This is a UI prototype. The {title.toLowerCase()} workflow will be connected to the backend in a later development step.</p>
        )}

        <div className="modal-footer">
          <button className="secondary-button" onClick={onClose}>Cancel</button>
          <button className="primary-button" onClick={onClose}>
            {isUpload ? 'Add to Queue' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
