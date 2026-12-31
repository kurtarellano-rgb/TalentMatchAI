
import { useState } from 'react';
import VacancyForm from './VacancyForm';
import Login from './Login';
import AIScreening from './AIScreening';
import ReportsAnalytics from './ReportsAnalytics';

import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness,
  Check, CheckCircle2, ChevronDown, CircleHelp, Clock3, Eye,
  FileSearch, FileUp, Home, List, Menu, Plus, Search, Settings,
  Sparkles, Users, X, Zap, ChartNoAxesColumnIncreasing, Info, Filter,
} from 'lucide-react';

type Page =
  | 'Dashboard'
  | 'Job Vacancies'
  | 'Applicants'
  | 'AI Screening'
  | 'Reports & Analytics'
  | 'Activity Log'
  | 'Create Job Vacancy';

const navItems: { label: Page; icon: typeof Home }[] = [
  { label: 'Dashboard', icon: Home },
  { label: 'Job Vacancies', icon: BriefcaseBusiness },
  { label: 'Applicants', icon: Users },
  { label: 'AI Screening', icon: Sparkles },
  { label: 'Reports & Analytics', icon: ChartNoAxesColumnIncreasing },
  { label: 'Activity Log', icon: List },
];

const dashboardActivityEvents = [
  { id: 'ACT-2026-008', date: '2026-12-18T10:15:00', category: 'Applicant', actor: 'System', description: 'Application received for Miguel Santos', applicant: 'Miguel Santos', applicationId: 'APP-2026-0148', vacancy: 'Backend Developer' },
  { id: 'ACT-2026-007', date: '2026-12-17T16:40:00', category: 'HR Assessment', actor: 'HR User', description: 'Angela Reyes moved to Shortlisted', applicant: 'Angela Reyes', applicationId: 'APP-2026-0147', vacancy: 'Software QA Engineer' },
  { id: 'ACT-2026-006', date: '2026-12-17T14:20:00', category: 'AI Screening', actor: 'System', description: 'Screening completed for Carlo Mendoza', applicant: 'Carlo Mendoza', applicationId: 'APP-2026-0146', vacancy: 'JavaScript Developer' },
  { id: 'ACT-2026-005', date: '2026-12-16T11:05:00', category: 'Resume Processing', actor: 'System', description: 'Resume extraction flagged for manual verification', applicant: 'Danica Flores', applicationId: 'APP-2026-0142', vacancy: 'Software QA Engineer' },
  { id: 'ACT-2026-004', date: '2026-12-15T15:30:00', category: 'HR Assessment', actor: 'HR User', description: 'Mark Villanueva moved to Shortlisted', applicant: 'Mark Villanueva', applicationId: 'APP-2026-0144', vacancy: 'Technical Support Engineer' },
  { id: 'ACT-2026-003', date: '2026-12-12T09:45:00', category: 'Applicant', actor: 'System', description: 'Second application received from Miguel Santos', applicant: 'Miguel Santos', applicationId: 'APP-2026-0143', vacancy: 'JavaScript Developer' },
  { id: 'ACT-2026-002', date: '2026-12-11T13:10:00', category: 'AI Screening', actor: 'System', description: 'Screening exception recorded for Danica Flores; manual verification required', applicant: 'Danica Flores', applicationId: 'APP-2026-0142', vacancy: 'Software QA Engineer' },
  { id: 'ACT-2026-001', date: '2026-12-10T08:50:00', category: 'Applicant', actor: 'System', description: 'Application received for Rafael Lim', applicant: 'Rafael Lim', applicationId: 'APP-2026-0141', vacancy: 'Backend Developer' },
];

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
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

  if (!isAuthenticated) {
  return <Login onLogin={() => setIsAuthenticated(true)} />;
}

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
                  <button
                    onClick={() => {
                      setIsAuthenticated(false);
                      setShowProfile(false);
                    }}
                  >
                    Sign out
                </button>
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
                label="Total Applications"
                value={String(applicationRecords.length)}
                change="8 records"
                direction="up"
                detail="7 unique applicants"
                onClick={() => goTo('Applicants')}
              />
              <KpiCard
                icon={BriefcaseBusiness}
                tone="purple"
                label="Active Vacancies"
                value={String(vacancyOptions.length)}
                change="5 open roles"
                direction="up"
                detail="Across current sample records"
                onClick={() => goTo('Job Vacancies')}
              />
              <KpiCard
                icon={CheckCircle2}
                tone="green"
                label="Shortlisted Applicants"
                value={String(applicationRecords.filter(a => a.status === 'Shortlisted').length)}
                change="3 decisions"
                direction="up"
                detail="HR status: Shortlisted"
                onClick={() => goTo('Applicants')}
              />
              <KpiCard
                icon={Clock3}
                tone="red"
                label="Pending HR Review"
                value={String(applicationRecords.filter(a => ['Under Review', 'For HR Review'].includes(a.status)).length)}
                change="3 applications"
                direction="down"
                detail="Under Review or For HR Review"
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

                  {vacancyOptions.map((option) => { const role = option.split(' - ')[0]; const count = applicationRecords.filter(a => a.vacancy === role).length; const screened = applicationRecords.filter(a => a.vacancy === role && a.screening === 'Completed').length; const progress = count ? Math.round((screened / count) * 100) : 0; return (
                    <button
                      className="vacancy-row"
                      key={role}
                      onClick={() => {
                        setQuery(role);
                        goTo('Job Vacancies');
                      }}
                    >
                      <span className="role-name">{role}</span>
                      <span className="applicant-count">{count}</span>
                      <span className="progress-cell">
                        <span className="progress-track">
                          <span style={{ width: `${progress}%` }} />
                        </span>
                        <b>{progress}%</b>
                      </span>
                    </button>
                  ); })}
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
                    value={String(applicationRecords.filter(a => a.screening === 'Completed').length)}
                    onClick={() => goTo('AI Screening')}
                  />
                  <SummaryRow
                    icon={Eye}
                    tone="purple"
                    label="Candidates for HR Review"
                    value={String(applicationRecords.filter(a => a.screening === 'Completed' && ['Under Review', 'For HR Review'].includes(a.status)).length)}
                    onClick={() => goTo('Applicants')}
                  />
                  <SummaryRow
                    icon={FileSearch}
                    tone="blue"
                    label="Documents Requiring Review"
                    value={String(applicationRecords.filter(a => a.screening === 'Requires Review').length)}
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
                    <strong>{applicationRecords.filter(a => a.screening === 'Requires Review').length}</strong>
                    <p>Applications with screening exceptions</p>
                    <button onClick={() => goTo('AI Screening')}>
                      Review Queue <ArrowRight size={16} />
                    </button>
                  </div>
                  <div className="suggested-matches">
                    <h3>Processing Overview</h3>
                    <div className="match-row">
                      <span className="match-person"><CheckCircle2 size={15} /></span>
                      <span><b>{applicationRecords.filter(a => a.screening === 'Completed').length}</b> screenings completed</span>
                    </div>
                    <div className="match-row">
                      <span className="match-person"><Clock3 size={15} /></span>
                      <span><b>{applicationRecords.filter(a => a.screening === 'Requires Review').length}</b> screening exceptions</span>
                    </div>
                    <div className="match-row">
                      <span className="match-person"><FileSearch size={15} /></span>
                      <span><b>{applicationRecords.filter(a => a.screening === 'Not Started').length}</b> awaiting screening</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="panel activity-panel">
                <div className="panel-heading">
                  <h2><List size={21} /> Recent Activities</h2>
                  <button className="text-link" onClick={() => goTo('Activity Log')}>
                    View All <ArrowRight size={16} />
                  </button>
                </div>
                <div className="activity-list">
                  {dashboardActivityEvents.slice(0, 4).map((event) => (
                    <div className="activity-row" key={event.id}>
                      <span className={`activity-icon ${event.category === 'AI Screening' ? 'purple' : event.category === 'Resume Processing' ? 'blue' : 'green'}`}>
                        {event.category === 'AI Screening' ? <Sparkles size={17} /> : event.category === 'Resume Processing' ? <FileSearch size={17} /> : <Check size={17} />}
                      </span>
                      <span className="activity-text">{event.description} · {event.vacancy}</span>
                      <time>{new Date(event.date).toLocaleDateString('en-PH', { day: '2-digit', month: 'short' })}</time>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <p className="demo-note">
              Dashboard metrics and activity history are calculated from the current eight sample applications and five vacancy records.
            </p>
          </div>
        ) : page === 'Create Job Vacancy' ? (
          <VacancyForm onCancel={() => goTo('Job Vacancies')} />
        ) : page === 'AI Screening' ? (
          <AIScreening applications={applicationRecords} />
        ) : page === 'Reports & Analytics' ? (
          <ReportsAnalytics applications={applicationRecords} />
        ) : page === 'Activity Log' ? (
          <ActivityLog onBack={() => goTo('Dashboard')} onOpenApplication={(applicant, applicationId) => { setQuery(applicationId || applicant); goTo('Applicants'); }} />
        ) : (
          <PagePlaceholder
            page={page}
            query={query}
            setQuery={setQuery}
            onAction={action}
            onCreateVacancy={() => goTo('Create Job Vacancy')}
          />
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
  "AI Screening": "Evaluate applicant alignment with approved vacancy requirements and record HR assessments.",
  "Reports & Analytics": "View recruitment and screening reports.",
  "Activity Log": "Review a chronological record of recruitment and screening activities.",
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
  id: string; applicantId: string; name: string; firstName: string; lastName: string;
  email: string; vacancy: string; businessUnit: string; location: string; branch: string;
  experience: string; yearsExperience: number; skills: string[]; match: number | null;
  screening: string; status: string; applied: string; appliedSort: string; duplicate: boolean;
};

const applicationRecords: ApplicationRecord[] = [
  { id: 'APP-2026-0148', applicantId: 'CAN-0091', name: 'Miguel Santos', firstName: 'Miguel', lastName: 'Santos', email: 'miguel.santos@example.com', vacancy: 'Backend Developer', businessUnit: 'Technology', location: 'Cebu City', branch: 'Cebu IT Park', experience: '4 years', yearsExperience: 4, skills: ['Java', 'Spring Boot', 'PostgreSQL', 'REST API'], match: 94, screening: 'Completed', status: 'Under Review', applied: '18 Dec 2026', appliedSort: '2026-12-18', duplicate: false },
  { id: 'APP-2026-0147', applicantId: 'CAN-0088', name: 'Angela Reyes', firstName: 'Angela', lastName: 'Reyes', email: 'angela.reyes@example.com', vacancy: 'Software QA Engineer', businessUnit: 'Quality Engineering', location: 'Mandaue City', branch: 'Cebu Business Park', experience: '3 years', yearsExperience: 3, skills: ['Selenium', 'Postman', 'SQL', 'Test Automation'], match: 88, screening: 'Completed', status: 'Shortlisted', applied: '17 Dec 2026', appliedSort: '2026-12-17', duplicate: false },
  { id: 'APP-2026-0146', applicantId: 'CAN-0094', name: 'Carlo Mendoza', firstName: 'Carlo', lastName: 'Mendoza', email: 'carlo.mendoza@example.com', vacancy: 'JavaScript Developer', businessUnit: 'Digital Solutions', location: 'Makati City', branch: 'GT Tower', experience: '2 years', yearsExperience: 2, skills: ['JavaScript', 'React', 'HTML', 'CSS'], match: 76, screening: 'Completed', status: 'For HR Review', applied: '17 Dec 2026', appliedSort: '2026-12-17', duplicate: false },
  { id: 'APP-2026-0145', applicantId: 'CAN-0082', name: 'Patricia Garcia', firstName: 'Patricia', lastName: 'Garcia', email: 'patricia.garcia@example.com', vacancy: 'Business Analyst', businessUnit: 'Business Solutions', location: 'Makati City', branch: 'GT Tower', experience: '5 years', yearsExperience: 5, skills: ['Requirements Analysis', 'Process Mapping', 'SQL'], match: null, screening: 'Not Started', status: 'New', applied: '16 Dec 2026', appliedSort: '2026-12-16', duplicate: false },
  { id: 'APP-2026-0144', applicantId: 'CAN-0079', name: 'Mark Villanueva', firstName: 'Mark', lastName: 'Villanueva', email: 'mark.villanueva@example.com', vacancy: 'Technical Support Engineer', businessUnit: 'IT Operations', location: 'Cebu City', branch: 'Cebu IT Park', experience: '3 years', yearsExperience: 3, skills: ['Windows', 'Microsoft 365', 'Networking'], match: 82, screening: 'Completed', status: 'Shortlisted', applied: '15 Dec 2026', appliedSort: '2026-12-15', duplicate: false },
  { id: 'APP-2026-0143', applicantId: 'CAN-0091', name: 'Miguel Santos', firstName: 'Miguel', lastName: 'Santos', email: 'miguel.santos@example.com', vacancy: 'JavaScript Developer', businessUnit: 'Digital Solutions', location: 'Cebu City', branch: 'Cebu IT Park', experience: '4 years', yearsExperience: 4, skills: ['JavaScript', 'React', 'Node.js', 'REST API'], match: 89, screening: 'Completed', status: 'Under Review', applied: '12 Dec 2026', appliedSort: '2026-12-12', duplicate: false },
  { id: 'APP-2026-0142', applicantId: 'CAN-0075', name: 'Danica Flores', firstName: 'Danica', lastName: 'Flores', email: 'danica.flores@example.com', vacancy: 'Software QA Engineer', businessUnit: 'Quality Engineering', location: 'Cebu City', branch: 'Cebu Business Park', experience: '2 years', yearsExperience: 2, skills: ['Manual Testing', 'Jira', 'SQL'], match: 68, screening: 'Requires Review', status: 'New', applied: '11 Dec 2026', appliedSort: '2026-12-11', duplicate: false },
  { id: 'APP-2026-0141', applicantId: 'CAN-0068', name: 'Rafael Lim', firstName: 'Rafael', lastName: 'Lim', email: 'rafael.lim@example.com', vacancy: 'Backend Developer', businessUnit: 'Technology', location: 'Makati City', branch: 'GT Tower', experience: '6 years', yearsExperience: 6, skills: ['Java', 'Microservices', 'Docker', 'AWS'], match: 96, screening: 'Completed', status: 'Shortlisted', applied: '10 Dec 2026', appliedSort: '2026-12-10', duplicate: false },
];

const vacancyOptions = [
  'Backend Developer - Technology (Cebu)',
  'Software QA Engineer - Quality Engineering (Cebu)',
  'JavaScript Developer - Digital Solutions (Makati)',
  'Business Analyst - Business Solutions (Makati)',
  'Technical Support Engineer - IT Operations (Cebu)',
];


function ActivityLog({ onBack, onOpenApplication }: { onBack: () => void; onOpenApplication: (applicant: string, applicationId: string) => void }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All activity types');
  const [period, setPeriod] = useState('All dates');
  const [actor, setActor] = useState('All actors');
  const events = dashboardActivityEvents.filter(event => {
    const haystack = [event.id, event.description, event.applicant, event.applicationId, event.vacancy, event.actor, event.category].join(' ').toLowerCase();
    const matchesSearch = haystack.includes(search.trim().toLowerCase());
    const matchesCategory = category === 'All activity types' || event.category === category;
    const matchesActor = actor === 'All actors' || event.actor === actor;
    const ageDays = (new Date('2026-12-24T23:59:59').getTime() - new Date(event.date).getTime()) / 86400000;
    const matchesPeriod = period === 'All dates' || (period === 'Last 7 days' ? ageDays <= 7 : ageDays <= 30);
    return matchesSearch && matchesCategory && matchesActor && matchesPeriod;
  });
  return <div className="activity-log-page">
    <div className="activity-log-back-row"><button className="secondary-button activity-log-back" onClick={onBack}><ArrowLeft size={15}/> Back to Dashboard</button></div>
    <div className="activity-log-toolbar">
      <div className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search applicant, vacancy, activity, or record ID..."/></div>
      <select aria-label="Filter activity type" value={category} onChange={e => setCategory(e.target.value)}><option>All activity types</option><option>Applicant</option><option>Resume Processing</option><option>AI Screening</option><option>HR Assessment</option><option>Vacancy</option></select>
      <select aria-label="Filter activity date" value={period} onChange={e => setPeriod(e.target.value)}><option>All dates</option><option>Last 7 days</option><option>Last 30 days</option></select>
      <select aria-label="Filter activity actor" value={actor} onChange={e => setActor(e.target.value)}><option>All actors</option><option>HR User</option><option>System</option></select>
      <button className="secondary-button" onClick={() => { setSearch(''); setCategory('All activity types'); setPeriod('All dates'); setActor('All actors'); }}>Reset filters</button>
    </div>
    <div className="panel activity-log-panel">
      <div className="panel-heading"><h2>Recruitment Activity</h2><span className="record-count">{events.length} events</span></div>
      {events.length ? <div className="activity-log-list">{events.map(event => <article className="activity-log-item" key={event.id}>
        <div className={`activity-log-marker ${event.category === 'AI Screening' ? 'purple' : event.category === 'Resume Processing' ? 'blue' : 'green'}`}>{event.category === 'AI Screening' ? <Sparkles size={17}/> : event.category === 'Resume Processing' ? <FileSearch size={17}/> : event.category === 'HR Assessment' ? <CheckCircle2 size={17}/> : <Users size={17}/>}</div>
        <div className="activity-log-description"><strong>{event.description}</strong><span>{event.category} · {event.actor} · {event.vacancy}</span><small>{event.applicant} · {event.applicationId}</small></div>
        <div className="activity-log-date"><strong>{new Date(event.date).toLocaleDateString('en-PH', { day: '2-digit', month: 'short', year: 'numeric' })}</strong><span>{new Date(event.date).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}</span></div>
        <button className="row-action" onClick={() => onOpenApplication(event.applicant, event.applicationId)}>View application <ArrowRight size={14}/></button>
      </article>)}</div> : <div className="empty-state">No activities match the selected filters.</div>}
    </div>
    <p className="demo-note">Illustrative activity history generated from the current sample applicant records. This is not a live or security audit log.</p>
  </div>;
}

function HelpTip({ text }: { text: string }) {
  return <span className="help-tip" tabIndex={0} aria-label={text}><Info size={14} /><span className="help-tip-popover" role="tooltip">{text}</span></span>;
}


type VacancyRecord = {
  id: string;
  title: string;
  businessUnit: string;
  location: string;
  applicantCount: number;
  status: string;
  seniority: string;
};

const vacancyRecords: VacancyRecord[] = [
  { id: 'VAC-DEMO-001', title: 'Software QA Engineer', businessUnit: 'Quality Engineering', location: 'Cebu', applicantCount: 48, status: 'Open', seniority: 'Not available' },
  { id: 'VAC-DEMO-002', title: 'Technical Support Engineer', businessUnit: 'IT Operations', location: 'Cebu', applicantCount: 37, status: 'Open', seniority: 'Not available' },
  { id: 'VAC-DEMO-003', title: 'Backend Developer', businessUnit: 'Technology', location: 'Makati', applicantCount: 29, status: 'Open', seniority: 'Not available' },
];

function PagePlaceholder({
  page, query, setQuery, onAction, onCreateVacancy,
}: {
  page: Page; query: string; setQuery: (v: string) => void;
  onAction: (v: string) => void; onCreateVacancy: () => void;
}) {
  const [filter, setFilter] = useState('All');
  const [hrStatusFilter, setHrStatusFilter] = useState('All HR statuses');
  const [screeningFilter, setScreeningFilter] = useState('All screening statuses');
  const [vacancyFilter, setVacancyFilter] = useState('All vacancies');
  const [applicantView, setApplicantView] = useState<'applications' | 'database'>('applications');
  const [selected, setSelected] = useState<ApplicationRecord | null>(null);
  const [selectedVacancy, setSelectedVacancy] = useState<VacancyRecord | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadVacancy, setUploadVacancy] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploadReviewed, setUploadReviewed] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [sortBy, setSortBy] = useState('applied-desc');
  const [branchFilter, setBranchFilter] = useState('All branches');
  const [cityFilter, setCityFilter] = useState('All cities');
  const [businessFilter, setBusinessFilter] = useState('All business units');
  const [minExperience, setMinExperience] = useState('');
  const [maxExperience, setMaxExperience] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [minMatch, setMinMatch] = useState('');
  const [maxMatch, setMaxMatch] = useState('');
  const isVacancies = page === 'Job Vacancies';
  const isScreening = page === 'AI Screening';
  const isApplicants = page === 'Applicants';
  const isApplicantDatabase = isApplicants && applicantView === 'database';
  const totalApplications = applicationRecords.length;

  const uniqueApplicants = new Set(
    applicationRecords.map(a => a.applicantId)
  ).size;

  const completedScreenings = applicationRecords.filter(
    a => a.screening === 'Completed'
  ).length;

  const awaitingHRReview = applicationRecords.filter(
    a => ['Under Review', 'For HR Review'].includes(a.status)
  ).length;

  const activeAdvancedFilters = [
    branchFilter !== 'All branches',
    cityFilter !== 'All cities',
    businessFilter !== 'All business units',
    minExperience !== '',
    maxExperience !== '',
    skillFilter.trim() !== '',
    !isApplicantDatabase && minMatch !== '',
    !isApplicantDatabase && maxMatch !== '',
  ].filter(Boolean).length;

  const matchesAdvanced = (a: ApplicationRecord, includeMatch = true) => {
    const minExp = minExperience === '' ? 0 : Number(minExperience);
    const maxExp = maxExperience === '' ? Number.POSITIVE_INFINITY : Number(maxExperience);
    const minScore = minMatch === '' ? 0 : Number(minMatch);
    const maxScore = maxMatch === '' ? 100 : Number(maxMatch);
    const match = a.match;
    const matchesExperience = a.yearsExperience >= minExp && a.yearsExperience <= maxExp;
    const matchesLocation =
      (branchFilter === 'All branches' || a.branch === branchFilter) &&
      (cityFilter === 'All cities' || a.location === cityFilter);
    const matchesBusinessUnit = businessFilter === 'All business units' || a.businessUnit === businessFilter;
    const matchesSkill = !skillFilter.trim() || a.skills.some(skill =>
      skill.toLowerCase().includes(skillFilter.trim().toLowerCase())
    );
    const matchesScore = !includeMatch || (
      match === null
        ? minMatch === '' && maxMatch === ''
        : match >= minScore && match <= maxScore
    );

    return matchesExperience && matchesLocation && matchesBusinessUnit && matchesSkill && matchesScore;
  };

  const filteredApplications = applicationRecords.filter(a => {
  const searchText = [
    a.name,
    a.email,
    a.vacancy,
    a.businessUnit,
    a.location,
    a.branch,
    a.skills.join(' '),
    a.id,
  ].join(' ').toLowerCase();

  const matchesQuery = searchText.includes(query.toLowerCase());

  const matchesHRStatus =
    hrStatusFilter === 'All HR statuses' ||
    a.status === hrStatusFilter;

  const matchesScreening =
    screeningFilter === 'All screening statuses' ||
    a.screening === screeningFilter;

  const matchesVacancy =
    vacancyFilter === 'All vacancies' ||
    a.vacancy === vacancyFilter;

  return (
    matchesQuery &&
    matchesHRStatus &&
    matchesScreening &&
    matchesVacancy &&
    matchesAdvanced(a)
  );
}).sort((a, b) => {
  const [key, direction] = sortBy.split('-');
  const multiplier = direction === 'desc' ? -1 : 1;

  if (key === 'experience') {
    return (a.yearsExperience - b.yearsExperience) * multiplier;
  }

  if (key === 'match') {
    return ((a.match ?? -1) - (b.match ?? -1)) * multiplier;
  }

  if (key === 'applied') {
    return a.appliedSort.localeCompare(b.appliedSort) * multiplier;
  }

  const av = key === 'firstName'
    ? a.firstName
    : key === 'location'
      ? a.branch
      : a.lastName;

  const bv = key === 'firstName'
    ? b.firstName
    : key === 'location'
      ? b.branch
      : b.lastName;

  return av.localeCompare(bv) * multiplier;
});

  const profiles = Array.from(
    new Map(
      [...applicationRecords]
        .sort((a, b) => b.appliedSort.localeCompare(a.appliedSort))
        .map(a => [a.applicantId, a])
    ).values()
  ).filter(a => {
    const matchesQuery = [
      a.name,
      a.email,
      a.skills.join(' '),
      a.location,
      a.branch,
      a.applicantId,
    ].join(' ').toLowerCase().includes(query.trim().toLowerCase());

    const personApplicationCount = applicationRecords.filter(
      application => application.applicantId === a.applicantId
    ).length;
    const matchesProfileFilter =
      filter === 'All' || (filter === 'Multiple applications' && personApplicationCount > 1);

    return matchesQuery && matchesProfileFilter && matchesAdvanced(a, false);
  }).sort((a, b) => {
    const [key, direction] = sortBy.split('-');
    const multiplier = direction === 'desc' ? -1 : 1;

    if (key === 'experience') {
      return (a.yearsExperience - b.yearsExperience) * multiplier;
    }
    if (key === 'location') {
      return a.branch.localeCompare(b.branch) * multiplier;
    }
    if (key === 'firstName') {
      return a.firstName.localeCompare(b.firstName) * multiplier;
    }
    if (key === 'applied') {
      return a.appliedSort.localeCompare(b.appliedSort) * multiplier;
    }
    return a.lastName.localeCompare(b.lastName) * multiplier;
  });

  const statusClass = (status: string) => status.toLowerCase().includes('short') ? 'shortlisted' : status.toLowerCase().includes('review') ? 'review' : status.toLowerCase().includes('new') ? 'new' : 'active-status';
  const resetAdvanced = () => {
    setBranchFilter('All branches');
    setCityFilter('All cities');
    setBusinessFilter('All business units');
    setMinExperience('');
    setMaxExperience('');
    setSkillFilter('');
    setMinMatch('');
    setMaxMatch('');
  };

  const resetApplicantFilters = () => {
    setQuery('');
    setFilter('All');
    setVacancyFilter('All vacancies');
    setHrStatusFilter('All HR statuses');
    setScreeningFilter('All screening statuses');
    setSortBy('applied-desc');
    resetAdvanced();
  };

  if (isVacancies && selectedVacancy) {
    return (
      <VacancyDetails
        vacancy={selectedVacancy}
        onBack={() => setSelectedVacancy(null)}
      />
    );
  }

  return (
    <div className="placeholder-page">
      {isApplicants && <div className="applicant-view-tabs" role="tablist" aria-label="Applicant views">
        <button type="button" role="tab" aria-selected={applicantView === 'applications'} className={`applicant-view-tab ${applicantView === 'applications' ? 'active' : ''}`} onClick={() => { setApplicantView('applications'); setFilter('All'); }}><BriefcaseBusiness size={17} />All Applications <span className="tab-count">{applicationRecords.length}</span></button>
        <button type="button" role="tab" aria-selected={applicantView === 'database'} className={`applicant-view-tab ${applicantView === 'database' ? 'active' : ''}`} onClick={() => { setApplicantView('database'); setFilter('All'); }}><Users size={17} />Applicant Database <span className="tab-count">{uniqueApplicants}</span></button>
      </div>}

      {isApplicants && <div className="applicant-kpis">
        <div>
          <span>Total applications</span>
          <strong>{totalApplications}</strong>
          <small>Across {new Set(applicationRecords.map(a => a.vacancy)).size} vacancies</small>
        </div>

        <div>
          <span>For HR review</span>
          <strong>{awaitingHRReview}</strong>
          <small>Applications currently under review</small>
        </div>

        <div>
          <span>Screening completed</span>
          <strong>{completedScreenings}</strong>
          <small>{totalApplications > 0
            ? Math.round((completedScreenings / totalApplications) * 100)
            : 0}% of applications
          </small>
        </div>

        <div>
          <span>Unique applicants</span>
          <strong>{uniqueApplicants}</strong>
          <small>Distinct applicant profiles</small>
        </div>
      </div>}

      {isApplicants ? (
        <div className="applicant-toolbar-layout">
          <div className="applicant-toolbar applicant-toolbar-primary-row">
            <div className="search-box">
              <Search size={18} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={isApplicantDatabase
                  ? 'Search name, email, skill, or branch...'
                  : 'Search applicant, vacancy, skill, branch, or application ID...'}
              />
            </div>
            <div className="toolbar-actions applicant-sort-actions">
              <select
                aria-label="Sort applicants"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                <option value="applied-desc">Newest application</option>
                <option value="applied-asc">Oldest application</option>
                <option value="lastName-asc">Last name: A-Z</option>
                <option value="lastName-desc">Last name: Z-A</option>
                <option value="firstName-asc">First name: A-Z</option>
                <option value="firstName-desc">First name: Z-A</option>
                <option value="location-asc">Branch: A-Z</option>
                <option value="location-desc">Branch: Z-A</option>
                <option value="experience-desc">Experience: Highest first</option>
                <option value="experience-asc">Experience: Lowest first</option>
                {!isApplicantDatabase && <>
                  <option value="match-desc">Vacancy match: Highest first</option>
                  <option value="match-asc">Vacancy match: Lowest first</option>
                </>}
              </select>
            </div>
          </div>

          <div className="applicant-toolbar applicant-toolbar-filter-row">
            <div className="toolbar-actions applicant-filter-actions">
              {!isApplicantDatabase && <select aria-label="Filter by vacancy" value={vacancyFilter} onChange={e => setVacancyFilter(e.target.value)}>
                <option>All vacancies</option>
                {[...new Set(applicationRecords.map(a => a.vacancy))].sort().map(v => <option key={v}>{v}</option>)}
              </select>}

              {!isApplicantDatabase ? <>
                <select aria-label="Filter by HR application status" value={hrStatusFilter} onChange={e => setHrStatusFilter(e.target.value)}>
                  <option>All HR statuses</option>
                  {[...new Set(applicationRecords.map(a => a.status))].sort().map(status => <option key={status} value={status}>{status}</option>)}
                </select>
                <select aria-label="Filter by screening status" value={screeningFilter} onChange={e => setScreeningFilter(e.target.value)}>
                  <option>All screening statuses</option>
                  {[...new Set(applicationRecords.map(a => a.screening))].sort().map(status => <option key={status} value={status}>{status}</option>)}
                </select>
              </> : <select aria-label="Filter applicant profiles" value={filter} onChange={e => setFilter(e.target.value)}>
                <option>All</option>
                <option>Multiple applications</option>
              </select>}

              <button type="button" className="secondary-button advanced-filter-button" onClick={() => setAdvancedOpen(open => !open)} aria-expanded={advancedOpen}>
                <Filter size={15} />
                {advancedOpen ? 'Hide advanced filters' : 'Advanced filters'}
                {activeAdvancedFilters > 0 && <span className="filter-count">{activeAdvancedFilters}</span>}
              </button>
              <button type="button" className="secondary-button applicant-reset-button" onClick={resetApplicantFilters}>Reset filters</button>
              <button type="button" className="primary-button" onClick={() => setUploadOpen(true)}><FileUp size={15} /> Upload Resumes</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="page-toolbar applicant-toolbar">
          <div className="search-box"><Search size={18} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder={isVacancies ? 'Search vacancies...' : 'Search records...'} /></div>
          <div className="toolbar-actions">
            <select aria-label={isVacancies ? "Filter vacancies by status" : "Filter records"} value={filter} onChange={e => setFilter(e.target.value)}>
              {isVacancies ? <>
                <option value="All">All statuses</option>
                <option value="Open">Open</option>
                <option value="On Hold">On Hold</option>
                <option value="Closed">Closed</option>
                <option value="Draft">Draft</option>
              </> : <>
                <option>All</option><option>In Progress</option><option>For Review</option><option>Completed</option>
              </>}
            </select>
            {isVacancies && <button type="button" className="primary-button" onClick={onCreateVacancy}><Plus size={15} /> Create Job Vacancy</button>}
          </div>
        </div>
      )}

      {isApplicants && advancedOpen && <section className="advanced-filter-panel" aria-label="Advanced applicant filters">
        <div className="advanced-filter-heading"><div><strong>Advanced filters</strong><small>Refine records by location, experience, skills, and vacancy alignment.</small></div><button type="button" className="text-link" onClick={resetAdvanced}>Clear advanced filters</button></div>
        <div className="advanced-filter-grid">
          <label>Office / Branch<select value={branchFilter} onChange={e => setBranchFilter(e.target.value)}><option>All branches</option>{[...new Set(applicationRecords.map(a => a.branch))].sort().map(v => <option key={v}>{v}</option>)}</select></label>
          <label>City / Location<select value={cityFilter} onChange={e => setCityFilter(e.target.value)}><option>All cities</option>{[...new Set(applicationRecords.map(a => a.location))].sort().map(v => <option key={v}>{v}</option>)}</select></label>
          <label>Business unit<select value={businessFilter} onChange={e => setBusinessFilter(e.target.value)}><option>All business units</option>{[...new Set(applicationRecords.map(a => a.businessUnit))].sort().map(v => <option key={v}>{v}</option>)}</select></label>
          <label>Minimum experience (years)<input type="number" min="0" max="50" value={minExperience} onChange={e => setMinExperience(e.target.value)} placeholder="e.g. 2"/></label>
          <label>Maximum experience (years)<input type="number" min="0" max="50" value={maxExperience} onChange={e => setMaxExperience(e.target.value)} placeholder="e.g. 8"/></label>
          <label>Skill contains<input value={skillFilter} onChange={e => setSkillFilter(e.target.value)} placeholder="e.g. Java, SQL, React"/></label>
          {!isApplicantDatabase && <><label>Minimum vacancy match (%)<input type="number" min="0" max="100" value={minMatch} onChange={e => setMinMatch(e.target.value)} placeholder="0"/></label><label>Maximum vacancy match (%)<input type="number" min="0" max="100" value={maxMatch} onChange={e => setMaxMatch(e.target.value)} placeholder="100"/></label></>}
        </div>
      </section>}

      <div className="panel placeholder-panel applicant-table-panel">
        <div className="panel-heading"><h2>{isVacancies ? 'Open Vacancies' : isScreening ? 'Screening Queue' : isApplicantDatabase ? 'Centralized Applicant Profiles' : isApplicants ? 'All Applications' : page}</h2><span className="record-count">{isApplicantDatabase ? profiles.length : isApplicants ? filteredApplications.length : 3} records shown | Demo data</span></div>
        {isApplicants && isApplicantDatabase && <div className="notice applicant-database-notice"><Users size={18} />A profile represents one person. Each vacancy submission is maintained as a separate application with its own screening result and HR status.</div>}
        {isScreening && <div className="notice"><Sparkles size={18} />AI screening compares extracted applicant information against approved RRF requirements. Matching scores support HR review and do not make hiring decisions.</div>}

        {isApplicants && !isApplicantDatabase && <div className="data-table applicant-data-table">
          <div className="data-head"><span>Applicant</span><span>Vacancy / Business Unit</span><span>Experience <HelpTip text="Relevant professional experience extracted from the resume. HR should verify it against the original document."/></span><span>Vacancy Match <HelpTip text="Indicates how closely the applicant's extracted qualifications align with this vacancy's approved required and preferred criteria. It is not a probability of being hired."/></span><span>Screening Status <HelpTip text="System-managed progress of resume extraction and AI analysis."/></span><span>HR Application Status <HelpTip text="Recruiter-managed stage of this application. It is separate from the technical screening status."/></span><span>Action</span></div>
          {filteredApplications.map(a => <div className="data-row application-data-row" key={a.id}>
            <span className="applicant-identity"><strong>{a.name}</strong><small>{a.id} | {a.applied}</small></span>
            <span className="vacancy-cell"><strong>{a.vacancy}</strong><small>{a.businessUnit} | {a.location} | {a.branch}</small></span>
            <span>{a.experience}</span>
            <span>{a.match === null ? <em className="score-pending">Not available</em> : <strong className={`match-score ${a.match >= 85 ? 'high' : a.match >= 70 ? 'medium' : 'low'}`}>{a.match}%</strong>}</span>
            <span><em className={`status-pill ${a.screening === 'Completed' ? 'active-status' : 'review'}`}>{a.screening}</em></span>
            <span><em className={`status-pill ${statusClass(a.status)}`}>{a.status}</em></span>
            <button className="row-action" onClick={() => setSelected(a)}>View details <ArrowRight size={14} /></button>
          </div>)}
          {filteredApplications.length === 0 && <div className="empty-state">No applications match the selected search and filters.</div>}
        </div>}

        {isApplicants && isApplicantDatabase && <div className="data-table applicant-data-table profile-data-table">
          <div className="data-head"><span>Applicant profile</span><span>Location / Experience</span><span>Key skills</span><span>Applications</span><span>Latest activity</span><span>Action</span></div>
          {profiles.map(a => { const personApps = applicationRecords.filter(x => x.applicantId === a.applicantId).sort((x, y) => y.appliedSort.localeCompare(x.appliedSort)); const latestApplication = personApps[0]; return <div className="data-row application-data-row" key={a.applicantId}>
            <span className="applicant-identity"><strong>{a.name}</strong><small>{a.email} | {a.applicantId}</small></span>
            <span className="vacancy-cell"><strong>{a.location}</strong><small>{a.branch} | {a.experience} experience</small></span>
            <span className="skill-list">{a.skills.slice(0, 3).map(skill => <i key={skill}>{skill}</i>)}</span>
            <span><strong>{personApps.length}</strong></span>
            <span className="vacancy-cell"><strong>{latestApplication.applied}</strong><small>{latestApplication.vacancy}</small></span>
            <button className="row-action" onClick={() => setSelected(latestApplication)}>View profile <ArrowRight size={14} /></button>
          </div>; })}
          {profiles.length === 0 && <div className="empty-state">No applicant profiles match your search and filters.</div>}
        </div>}

        {!isApplicants && <div className="data-table"><div className="data-head"><span>{isVacancies ? 'Position' : 'Record'}</span><span>Related information</span><span>Status</span><span>Action</span></div>{(isVacancies ? vacancyRecords.filter(v => (filter === 'All' || v.status === filter) && `${v.title} ${v.businessUnit} ${v.location}`.toLowerCase().includes(query.toLowerCase())) : ['Resume extraction', 'Requirement matching', 'HR verification']).map((r, i) => { const vacancy = isVacancies ? r as VacancyRecord : null; const label = vacancy ? vacancy.title : r as string; return <div className="data-row" key={vacancy ? vacancy.id : label}><strong>{label}</strong><span>{vacancy ? `${vacancy.applicantCount} applications | ${vacancy.location}` : ['7 completed today', '3 awaiting HR review', '2 documents flagged'][i]}</span><span><em className={`status-pill ${vacancy ? statusClass(vacancy.status) : i === 1 ? 'review' : 'active-status'}`}>{vacancy ? vacancy.status : ['Completed', 'For Review', 'In Progress'][i]}</em></span><button className="row-action" onClick={() => vacancy ? setSelectedVacancy(vacancy) : onAction(`View ${label}`)}>View details <ArrowRight size={14} /></button></div>; })}{isVacancies && vacancyRecords.filter(v => (filter === 'All' || v.status === filter) && `${v.title} ${v.businessUnit} ${v.location}`.toLowerCase().includes(query.toLowerCase())).length === 0 && <div className="empty-state">No vacancies match the selected status and search.</div>}</div>}
      </div>
      <p className="demo-note">Illustrative sample records for frontend validation. No live applicant data or backend connection is used.</p>

      {selected && <div className="modal-backdrop" onMouseDown={() => setSelected(null)}><div className="modal applicant-detail-modal" onMouseDown={e => e.stopPropagation()}><div className="modal-heading"><div><span className="detail-eyebrow">{selected.id} | {selected.applicantId}</span><h2>{selected.name}</h2></div><button onClick={() => setSelected(null)} aria-label="Close"><X size={20}/></button></div><p className="detail-email">{selected.email} | {selected.location} | {selected.branch} | {selected.experience} experience</p><div className="detail-section"><h3>Application</h3><strong>{selected.vacancy}</strong><span>{selected.businessUnit} | Applied {selected.applied}</span></div><div className="detail-metrics"><div><small>Vacancy match score</small><strong>{selected.match === null ? 'Not available' : `${selected.match}%`}</strong></div><div><small>Screening status</small><strong>{selected.screening}</strong></div><div><small>HR application status</small><strong>{selected.status}</strong></div></div><div className="detail-section"><h3>Extracted skills (illustrative)</h3><div className="detail-skills">{selected.skills.map(skill => <i key={skill}>{skill}</i>)}</div></div><div className="notice">Vacancy Match Score reflects alignment with this vacancy's criteria. It is not a hiring probability. HR must verify source evidence and make recruitment decisions.</div><div className="modal-footer"><button className="secondary-button" onClick={() => setSelected(null)}>Close</button></div></div></div>}

      {uploadOpen && <div className="modal-backdrop" onMouseDown={() => setUploadOpen(false)}><div className="modal upload-workflow-modal" onMouseDown={e => e.stopPropagation()}><div className="modal-heading"><div><span className="detail-eyebrow">APPLICANT INTAKE</span><h2>Upload Resumes</h2></div><button onClick={() => setUploadOpen(false)} aria-label="Close"><X size={20}/></button></div><p>Select the vacancy first so each resume can be screened against the correct approved requirements.</p><label className="field-label">Target vacancy <select value={uploadVacancy} onChange={e => { setUploadVacancy(e.target.value); setUploadReviewed(false); }}><option value="">Select a vacancy</option>{vacancyOptions.map(v => <option key={v} value={v}>{v}</option>)}</select></label><label className="upload-drop"><FileUp size={30}/><strong>Select applicant resumes</strong><span>PDF or DOCX | Multiple files supported | Frontend demo only</span><input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple onChange={e => { setFiles(Array.from(e.target.files || [])); setUploadReviewed(false); }}/></label>{files.length > 0 && <div className="selected-files"><strong>{files.length} file(s) selected</strong>{files.map((f, i) => <span key={`${f.name}-${i}`}><FileSearch size={14}/>{f.name}<small>{(f.size / 1024 / 1024).toFixed(2)} MB</small></span>)}</div>}{uploadReviewed && <div className="notice"><CheckCircle2 size={18}/>Demo validation complete. {files.length} file(s) are staged for {uploadVacancy.split(' - ')[0]}. No files have been uploaded or screened.</div>}<div className="modal-footer"><button className="secondary-button" onClick={() => setUploadOpen(false)}>Cancel</button><button className="primary-button" disabled={!uploadVacancy || files.length === 0} onClick={() => setUploadReviewed(true)}>Review upload</button></div></div></div>}
    </div>
  );
}


function VacancyDetails({
  vacancy,
  onBack,
}: {
  vacancy: VacancyRecord;
  onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'Overview' | 'Requirements' | 'Evaluation Criteria' | 'Evaluation Setup Confirmation'>('Overview');
  const [weights, setWeights] = useState([
    { name: 'Technical Skills', value: 40 },
    { name: 'Relevant Experience', value: 30 },
    { name: 'Education', value: 20 },
    { name: 'Certifications', value: 10 },
  ]);
  const [hrReviewer, setHrReviewer] = useState('');
  const [managerApprover, setManagerApprover] = useState('');
  const [approvalNote, setApprovalNote] = useState('');
  const [requirementsReviewed, setRequirementsReviewed] = useState(false);
  const [weightsReviewed, setWeightsReviewed] = useState(false);
  const [managerConfirmed, setManagerConfirmed] = useState(false);
  const [setupConfirmed, setSetupConfirmed] = useState(false);
  const [confirmedAt, setConfirmedAt] = useState<string | null>(null);
  const totalWeight = weights.reduce((total, item) => total + item.value, 0);

  const updateWeight = (index: number, value: string) => {
    const numericValue = value === '' ? 0 : Number(value);
    setWeights(current => current.map((item, i) =>
      i === index ? { ...item, value: Number.isFinite(numericValue) ? numericValue : 0 } : item
    ));
    setSetupConfirmed(false);
    setConfirmedAt(null);
  };

  return (
    <div className="vacancy-details-page">
      <div className="vacancy-details-back-row">
        <button type="button" className="secondary-button" onClick={onBack}>
          <ArrowLeft size={15} /> Back to Job Vacancies
        </button>
      </div>

      <section className="panel vacancy-details-card">
        <div className="vacancy-details-header">
          <div>
            <span className="vacancy-details-eyebrow">{vacancy.id} · VACANCY DETAILS</span>
            <h2>{vacancy.title}</h2>
            <p>{vacancy.businessUnit} · {vacancy.location}</p>
          </div>
          <span className="status-pill active-status">{vacancy.status}</span>
        </div>

        <div className="vacancy-details-summary">
          <div><span>Applicants</span><strong>{vacancy.applicantCount}</strong></div>
          <div><span>Business Unit</span><strong>{vacancy.businessUnit}</strong></div>
          <div><span>Location</span><strong>{vacancy.location}</strong></div>
          <div><span>Seniority</span><strong>{vacancy.seniority}</strong></div>
        </div>

        <nav className="vacancy-details-tabs" aria-label="Vacancy detail sections">
          {(['Overview', 'Requirements', 'Evaluation Criteria', 'Evaluation Setup Confirmation'] as const).map(tab => (
            <button
              type="button"
              key={tab}
              className={activeTab === tab ? 'active' : ''}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>

        {activeTab === 'Overview' && (
          <div className="vacancy-details-section">
            <div className="vacancy-details-section-heading">
              <div><h3>Vacancy Overview</h3><p>Key information currently available for this vacancy.</p></div>
            </div>
            <div className="vacancy-details-info-grid">
              <div><span>Vacancy ID</span><strong>{vacancy.id}</strong></div>
              <div><span>Position Title</span><strong>{vacancy.title}</strong></div>
              <div><span>Business Unit</span><strong>{vacancy.businessUnit}</strong></div>
              <div><span>Location Assignment</span><strong>{vacancy.location}</strong></div>
              <div><span>Vacancy Status</span><strong>{vacancy.status}</strong></div>
              <div><span>Number of Applications</span><strong>{vacancy.applicantCount}</strong></div>
            </div>
            <div className="vacancy-details-note">
              The current Job Vacancies list uses sample records. The approved RRF and full registration fields are not yet connected to this details view.
            </div>
          </div>
        )}

        {activeTab === 'Requirements' && (
          <div className="vacancy-details-section">
            <div className="vacancy-details-section-heading">
              <div><h3>Vacancy Requirements</h3><p>Mandatory qualifications and preferred qualifications from the approved RRF.</p></div>
            </div>
            <div className="vacancy-details-empty">
              <FileSearch size={24} />
              <strong>No RRF requirements are available in this sample record.</strong>
              <span>Once vacancy registration is connected to persistent data, the requirements entered during registration can be reviewed here.</span>
            </div>
          </div>
        )}

        {activeTab === 'Evaluation Criteria' && (
          <div className="vacancy-details-section">
            <div className="vacancy-details-section-heading">
              <div><h3>Evaluation Criteria Configuration</h3><p>Set the contribution of each evaluation category for this vacancy.</p></div>
              <span className={`vacancy-weight-total ${totalWeight === 100 ? 'valid' : 'invalid'}`}>Total: {totalWeight}%</span>
            </div>
            <div className="vacancy-details-note">
              These are illustrative starting weights only. Review the categories and weights with the hiring manager, then record confirmation in the Evaluation Setup Confirmation tab. Mandatory requirements should be assessed separately from the weighted score.
            </div>
            <div className="vacancy-weight-list">
              {weights.map((item, index) => (
                <label className="vacancy-weight-row" key={item.name}>
                  <span>{item.name}</span>
                  <div><input type="number" min="0" max="100" value={item.value} onChange={event => updateWeight(index, event.target.value)} /><b>%</b></div>
                </label>
              ))}
            </div>
            <div className="vacancy-weight-validation">
              {totalWeight === 100 ? 'The category weights total 100%.' : 'Adjust the category weights so the total equals 100% before confirming the evaluation setup.'}
            </div>
            <p className="vacancy-details-footnote">Changes are held in this browser view only and are not saved to the backend.</p>
          </div>
        )}

        {activeTab === 'Evaluation Setup Confirmation' && (
          <div className="vacancy-details-section">
            <div className="vacancy-details-section-heading">
              <div><h3>Evaluation Setup Confirmation</h3><p>Confirm that the screening requirements and evaluation criteria reflect the approved RRF and agreed hiring expectations.</p></div>
              <span className={`vacancy-weight-total ${setupConfirmed ? 'valid' : 'invalid'}`}>{setupConfirmed ? 'Confirmed' : 'Pending Confirmation'}</span>
            </div>
            <div className="vacancy-details-note">The original RRF approval is not repeated here. This confirmation covers only the requirements and scoring methodology KensAI will use to assist HR in assessing applicants.</div>
            <div className="vacancy-details-confirm-checklist">
              <strong>Confirmation checklist</strong>
              <label><input type="checkbox" checked={requirementsReviewed} onChange={event => { setRequirementsReviewed(event.target.checked); setSetupConfirmed(false); setConfirmedAt(null); }} /> Requirements reflect the approved RRF.</label>
              <label><input type="checkbox" checked={weightsReviewed} onChange={event => { setWeightsReviewed(event.target.checked); setSetupConfirmed(false); setConfirmedAt(null); }} /> Evaluation categories and weights have been reviewed.</label>
              <label><input type="checkbox" checked={managerConfirmed} onChange={event => { setManagerConfirmed(event.target.checked); setSetupConfirmed(false); setConfirmedAt(null); }} /> Hiring manager has confirmed the evaluation methodology.</label>
            </div>
            <div className="vacancy-details-form-grid">
              <label>HR Reviewer<input value={hrReviewer} onChange={event => { setHrReviewer(event.target.value); setSetupConfirmed(false); setConfirmedAt(null); }} placeholder="Enter HR reviewer name" /></label>
              <label>Hiring Manager / Evaluator<input value={managerApprover} onChange={event => { setManagerApprover(event.target.value); setSetupConfirmed(false); setConfirmedAt(null); }} placeholder="Enter hiring manager name" /></label>
              <label className="full-width">Review Notes (optional)<textarea rows={4} value={approvalNote} onChange={event => { setApprovalNote(event.target.value); setSetupConfirmed(false); setConfirmedAt(null); }} placeholder="Record agreements, clarifications, or changes." /></label>
            </div>
            {setupConfirmed && confirmedAt && <div className="vacancy-details-note">Evaluation setup confirmed in this browser session on {confirmedAt}. This is a frontend demonstration; the confirmation is not saved to the backend.</div>}
            <div className="vacancy-details-confirm-actions">
              <button type="button" className="primary-button" disabled={!requirementsReviewed || !weightsReviewed || !managerConfirmed || !hrReviewer.trim() || !managerApprover.trim() || totalWeight !== 100} onClick={() => { setSetupConfirmed(true); setConfirmedAt(new Date().toLocaleString()); }}>Confirm Evaluation Setup</button>
              {!setupConfirmed && <span>Complete the checklist, enter both names, and ensure the evaluation weights total 100%.</span>}
            </div>
            <p className="vacancy-details-footnote">Prototype behavior: confirmation changes the status in this browser view only. It does not persist a record or enable the actual AI screening workflow.</p>
          </div>
        )}
      </section>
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
