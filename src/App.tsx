
import { useState } from 'react';
import VacancyForm from './VacancyForm';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness,
  Check, CheckCircle2, ChevronDown, CircleHelp, Clock3, Database, Eye,
  FileSearch, FileUp, Home, List, Menu, Plus, RefreshCw, Search, Settings,
  Sparkles, Users, X, Zap, ChartNoAxesColumnIncreasing,
} from 'lucide-react';

type Page =
  | 'Dashboard'
  | 'Job Vacancies'
  | 'Applicants'
  | 'AI Screening'
  | 'Applicant Database'
  | 'Reports & Analytics'
  | 'Create Job Vacancy';

const navItems: { label: Page; icon: typeof Home }[] = [
  { label: 'Dashboard', icon: Home },
  { label: 'Job Vacancies', icon: BriefcaseBusiness },
  { label: 'Applicants', icon: Users },
  { label: 'AI Screening', icon: Sparkles },
  { label: 'Applicant Database', icon: Database },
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
                  <button onClick={() => action('Upload Resumes')}>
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
  Applicants: "Manage applicant profiles and application records.",
  "AI Screening": "Review AI-assisted resume analysis and candidate matching.",
  "Applicant Database": "Access and organize centralized applicant records.",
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

function PagePlaceholder({
  page,
  query,
  setQuery,
  onAction,
  onCreateVacancy,
}: {
  page: Page;
  query: string;
  setQuery: (v: string) => void;
  onAction: (v: string) => void;
  onCreateVacancy: () => void;
}) {
  const [filter, setFilter] = useState('All');
  const isVacancies = page === 'Job Vacancies';
  const isScreening = page === 'AI Screening';

  const rows = isVacancies
    ? ['Software QA Engineer', 'Technical Support Engineer', 'Backend Developer']
    : ['Juan Dela Cruz', 'Maria Santos', 'Angela Reyes', 'Mark Villanueva'];

  return (
    <div className="placeholder-page">
      <div className="page-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={isVacancies ? 'Search vacancies...' : 'Search records...'}
          />
        </div>

        <div className="toolbar-actions">
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option>All</option>
            <option>In Progress</option>
            <option>For Review</option>
            <option>Completed</option>
          </select>
          <button
            className="primary-button"
            onClick={() => isVacancies ? onCreateVacancy() : onAction(isScreening ? 'Start Screening' : 'Upload Resumes')}
          >
            <Plus size={17} />
            {isVacancies ? 'Create Vacancy' : isScreening ? 'Start Screening' : 'Add New'}
          </button>
        </div>
      </div>

      <div className="panel placeholder-panel">
        <div className="panel-heading">
          <h2>
            {isVacancies
              ? 'Open Vacancies'
              : isScreening
                ? 'Screening Queue'
                : page}
          </h2>
          <span className="record-count">{rows.length} sample records</span>
        </div>

        {isScreening && (
          <div className="notice">
            <Sparkles size={18} />
            Screening compares extracted applicant information against approved RRF requirements. Scores are recommendations for HR review, not automatic decisions.
          </div>
        )}

        <div className="data-table">
          <div className="data-head">
            <span>{isVacancies ? 'Position' : 'Applicant'}</span>
            <span>{isVacancies ? 'Applicants' : 'Related information'}</span>
            <span>Status</span>
            <span>Action</span>
          </div>

          {rows
            .filter(r => r.toLowerCase().includes(query.toLowerCase()))
            .map((r, i) => (
              <div className="data-row" key={r}>
                <strong>{r}</strong>
                <span>
                  {isVacancies
                    ? `${[48, 37, 29][i]} applicants`
                    : isScreening
                      ? 'Document extraction complete'
                      : 'Application record available'}
                </span>
                <span>
                  <em className={`status-pill ${i % 2 ? 'review' : 'active-status'}`}>
                    {i % 2 ? 'For Review' : isVacancies ? 'Open' : 'Active'}
                  </em>
                </span>
                <button className="row-action" onClick={() => onAction(`View ${r}`)}>
                  View details <ArrowRight size={14} />
                </button>
              </div>
            ))}
        </div>
      </div>

      <p className="demo-note">
        This page is a frontend navigation placeholder. Connect it to the Spring Boot API to display live records.
      </p>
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
