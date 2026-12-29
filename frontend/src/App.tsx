import { useState } from "react";
import VacancyForm from "./VacancyForm";
import Login from "./Login";

import {
  BriefcaseBusiness,
  FileUp,
  Home,
  List,
  Menu,
  Plus,
  Settings,
  Sparkles,
  Users,
  X,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

type Page =
  | "Dashboard"
  | "Job Vacancies"
  | "Applicants"
  | "AI Screening"
  | "Reports & Analytics"
  | "Activity Log"
  | "Directory"
  | "Create Job Vacancy";

const navItems: { label: Page; icon: typeof Home }[] = [
  { label: "Dashboard", icon: Home },
  { label: "Job Vacancies", icon: BriefcaseBusiness },
  { label: "Applicants", icon: Users },
  { label: "AI Screening", icon: Sparkles },
  { label: "Reports & Analytics", icon: ChartNoAxesColumnIncreasing },
  { label: "Activity Log", icon: List },
  { label: "Directory", icon: Settings },
];

import { useEffect } from "react";
import {
  api,
  upload,
  type User,
  type Workspace,
  type Vacancy,
  type Item,
  type Profile,
  type Applicant,
  type Application,
} from "./api/work";
import { LogOut, RefreshCw } from "lucide-react";
const stages = [
  "Pending review",
  "Shortlisted",
  "Interview",
  "Offered",
  "Hired",
  "Declined",
  "Withdrawn",
];
const blank: Profile = {
  name: "",
  email: "",
  phone: "",
  skills: "",
  education: "",
  experience: "",
};
const fmt = (value: string) => new Date(value).toLocaleString();
export default function App() {
  const [user, setUser] = useState<User | null>();
  useEffect(() => {
    let mounted = true;
    api<User>("/auth/me")
      .then((x) => {
        if (mounted) setUser(x);
      })
      .catch(() => {
        if (mounted) setUser(null);
      });
    const reset = () => setUser(null);
    window.addEventListener("signedout", reset);
    return () => {
      mounted = false;
      window.removeEventListener("signedout", reset);
    };
  }, []);
  if (user === undefined) return <p>Opening KensAI…</p>;
  if (!user) return <Login onLogin={setUser} />;
  return <Portal user={user} exit={() => setUser(null)} />;
}

function Portal({ user, exit }: { user: User; exit: () => void }) {
  const [data, setData] = useState<Workspace>();
  const [units, setUnits] = useState<Item[]>([]);
  const [projects, setProjects] = useState<Item[]>([]);
  const [page, setPage] = useState<Page>("Dashboard");
  const [mobileNav, setMobileNav] = useState(false);
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [query, search] = useState("");
  const [draft, edit] = useState<Vacancy>();
  const [person, pick] = useState<Applicant | null>();
  const [candidate, choose] = useState("");
  const [job, select] = useState("");
  const [stage, filter] = useState("");
  const [selected, review] = useState("");
  const [screen, screening] = useState(true);
  const [notice, notify] = useState("");
  async function load() {
    const [d, u, p] = await Promise.all([
      api<Workspace>("/work"),
      api<Item[]>("/business-units?activeOnly=true"),
      api<Item[]>("/projects?activeOnly=true"),
    ]);
    setData(d);
    setUnits(u);
    setProjects(p);
    return d;
  }
  async function run(task: () => Promise<unknown>) {
    if (busy) return;
    wait(true);
    fail("");
    notify("");
    try {
      await task();
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void run(load);
  }, []);
  function goTo(next: Page) {
    setPage(next);
    setMobileNav(false);
    search("");
    filter("");
    review("");
    fail("");
    notify("");
    pick(undefined);
    edit(undefined);
    select("");
    choose("");
    window.scrollTo(0, 0);
  }
  const people = data?.applicants || [],
    jobs = data?.vacancies || [],
    apps = data?.applications || [];
  const open = jobs.filter((v) => v.state === "Open");
  const title = (id: string) =>
    jobs.find((x) => x.id === id)?.title || "Untitled";
  const name = (id: string) =>
    people.find((x) => x.id === id)?.name || "Unknown";
  const metrics = [
    ["Open vacancies", open.length, "Job Vacancies"],
    ["Applicants", people.length, "Applicants"],
    [
      "Pending review",
      apps.filter((x) => x.stage === stages[0]).length,
      "AI Screening",
    ],
    [
      "Hired",
      apps.filter((x) => x.stage === "Hired").length,
      "Reports & Analytics",
    ],
  ] as const;
  const matches = (...parts: string[]) =>
    parts.join(" ").toLowerCase().includes(query.toLowerCase().trim());
  const find = (
    <input
      type="search"
      placeholder="Search records"
      aria-label="Search records"
      value={query}
      onChange={(e) => search(e.target.value)}
    />
  );
  const current = apps.find((a) => a.id === selected);
  const filtered = apps.filter(
    (a) =>
      (!stage || a.stage === stage) &&
      matches(name(a.applicant_id), title(a.vacancy_id), a.stage),
  );
  const log = (
    <section className="hr-panel">
      <h2>Recent activity</h2>
      {!data?.activity.length && <p>No changes yet.</p>}
      {data?.activity
        .filter((x) => matches(x.email, x.action, x.target))
        .slice(0, page === "Dashboard" ? 6 : 500)
        .map((x) => (
          <div className="hr-row" key={x.id}>
            <div>
              <strong>{x.action}</strong>
              <small>
                {x.email} · {fmt(x.occurred_at)}
              </small>
            </div>
            <code title={x.target}>{x.target.slice(0, 8)}</code>
          </div>
        ))}
    </section>
  );
  const saveProfile = (profile: Profile) =>
    run(async () => {
      const id = await api<string>(
        "/work/applicants" +
          (person ? "?id=" + person.id + "&revision=" + person.revision : ""),
        profile,
      );
      await load();
      pick(undefined);
      notify("Applicant saved.");
      choose(id);
    });
  const reviewList = (
    <section className="hr-panel">
      <div className="hr-row">
        <h2>Applications · {filtered.length}</h2>
        {find}
        <select
          aria-label="Filter by stage"
          value={stage}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All stages</option>
          {stages.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {!filtered.length && <p>No applications to show.</p>}
      {filtered.map((a) => (
        <div className="hr-row" key={a.id}>
          <div>
            <strong>{name(a.applicant_id)}</strong>
            <small>
              {title(a.vacancy_id)} · {fmt(a.updated_at)}
            </small>
          </div>
          <span className="hr-chip">{a.stage}</span>
          <button onClick={() => review(a.id)}>Review</button>
        </div>
      ))}
    </section>
  );
  return (
    <div className="app-shell">
      <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
        <div className="brand">
          <div className="brand-mark">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span>
            Kens<b>AI</b>
          </span>
          <button
            className="mobile-close"
            aria-label="Close menu"
            onClick={() => setMobileNav(false)}
          >
            <X />
          </button>
        </div>
        <nav className="nav-list">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={"nav-item " + (page === label ? "active" : "")}
              onClick={() => goTo(label)}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </nav>
        <div className="hr-foot">
          <b>{user.fullName}</b>
          <small>{user.email}</small>
          <button
            className="nav-item"
            onClick={() =>
              run(async () => {
                await api("/auth/logout", {});
                exit();
              })
            }
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>
      {mobileNav && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileNav(false)}
          aria-label="Close"
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileNav(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>
          <div className="page-heading">
            <h1>{page}</h1>
            <p>
              {data
                ? data.live
                  ? "Gemini · document text sent for extraction"
                  : "Local extraction · labeled fields and exact matches"
                : "HR workspace"}
            </p>
          </div>
          <button
            className="icon-button"
            disabled={busy}
            aria-label="Refresh"
            onClick={() => run(load)}
          >
            <RefreshCw size={18} />
          </button>
        </header>
        <div className="hr-body">
          {busy && (
            <div role="status" className="hr-note">
              Working…
            </div>
          )}
          {error && (
            <div role="alert" className="hr-note bad">
              {error}
            </div>
          )}
          {notice && (
            <div className="hr-note" role="status">
              {notice}
            </div>
          )}
          {data && (
            <>
              {(page === "Dashboard" || page === "Reports & Analytics") && (
                <div className="hr-metrics">
                  {metrics.map(([label, n, to]) => (
                    <button
                      key={label}
                      onClick={() => {
                        goTo(to);
                        if (label === "Pending review") filter(stages[0]);
                      }}
                    >
                      <span>{label}</span>
                      <b>{n}</b>
                    </button>
                  ))}
                </div>
              )}
              {page === "Dashboard" && (
                <>
                  <section className="hr-welcome">
                    <div>
                      <small>RECRUITMENT WORKSPACE</small>
                      <h2>Welcome, {user.fullName.split(" ")[0]}</h2>
                      <p>
                        {jobs.filter((j) => j.state === "Draft").length} vacancy
                        drafts · {apps.length} applications
                      </p>
                    </div>
                    <button onClick={() => goTo("Create Job Vacancy")}>
                      <Plus size={16} />
                      Register RRF
                    </button>
                    <button onClick={() => goTo("Applicants")}>
                      <FileUp size={16} />
                      Import resume
                    </button>
                  </section>
                  {log}
                </>
              )}
              {page === "Activity Log" && (
                <>
                  {find}
                  {log}
                </>
              )}
              {page === "Job Vacancies" && (
                <section className="hr-panel">
                  <div className="hr-row">
                    {find}
                    <button
                      className="solid"
                      onClick={() => goTo("Create Job Vacancy")}
                    >
                      + Register RRF
                    </button>
                  </div>
                  {!jobs.length && (
                    <p>
                      Register an approved resource requirement form to get
                      started.
                    </p>
                  )}
                  {jobs
                    .filter((v) =>
                      matches(
                        v.title,
                        v.state,
                        v.details.request.businessUnit,
                        v.details.request.trackingNo,
                      ),
                    )
                    .map((v) => (
                      <div key={v.id} className="hr-row">
                        <details>
                          <summary>
                            {v.title || "Untitled vacancy"} ·{" "}
                            {v.details.request.businessUnit || "Unassigned"}
                          </summary>
                          <p>
                            {v.details.request.projectName} ·{" "}
                            {v.details.resource.headcount} opening(s) ·{" "}
                            {v.details.resource.startDate}
                          </p>
                          <p>{v.details.roleDescription}</p>
                          {["mandatory", "preferred"].map((k) => (
                            <div key={k}>
                              <strong>
                                {k === "mandatory" ? "Required" : "Preferred"}
                              </strong>
                              {v.details[k].map((x: any) => (
                                <p key={x.id}>{x.description}</p>
                              ))}
                            </div>
                          ))}
                          <p>
                            {apps.filter((x) => x.vacancy_id === v.id).length}{" "}
                            applications
                          </p>
                          <Details data={v.details} />
                        </details>
                        <span className="hr-chip">{v.state}</span>
                        {v.state === "Draft" ? (
                          <button
                            onClick={() => {
                              goTo("Create Job Vacancy");
                              edit(v);
                            }}
                          >
                            Continue draft
                          </button>
                        ) : (
                          <>
                            {v.state === "Open" && (
                              <button
                                onClick={() => {
                                  goTo("AI Screening");
                                  select(v.id);
                                }}
                              >
                                Add application
                              </button>
                            )}
                            <button
                              disabled={busy}
                              onClick={() =>
                                run(async () => {
                                  await api(
                                    "/work/vacancies/" +
                                      v.id +
                                      "/state?state=" +
                                      (v.state === "Open" ? "Closed" : "Open") +
                                      "&revision=" +
                                      v.revision,
                                    {},
                                  );
                                  await load();
                                })
                              }
                            >
                              {v.state === "Open" ? "Close" : "Reopen"}
                            </button>
                          </>
                        )}
                      </div>
                    ))}
                </section>
              )}
              {page === "Create Job Vacancy" && (
                <VacancyForm
                  initial={draft}
                  live={data.live}
                  actor={user.fullName}
                  directory={{
                    businessUnits: units.map((x) => x.name),
                    projects: projects.map((x) => x.name),
                    people: data.people.map((x) => x.name),
                    positions: jobs.map((x) => x.title),
                  }}
                  saved={() => {
                    goTo("Job Vacancies");
                    void run(load);
                  }}
                  onCancel={() => {
                    goTo("Job Vacancies");
                    void run(load);
                  }}
                />
              )}
              {page === "Applicants" && (
                <>
                  <section className="hr-panel">
                    <h2>Applicant directory</h2>
                    {data.live && (
                      <p>
                        Gemini receives the resume text. Only upload documents
                        approved for processing.
                      </p>
                    )}
                    <p>
                      PDF or DOCX · 5 MB maximum. Each import creates an
                      editable record. Check existing profiles first.
                    </p>
                    <div className="hr-row">
                      {find}
                      <label className="hr-file">
                        Import resume
                        <input
                          type="file"
                          disabled={busy}
                          accept=".pdf,.docx"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (file)
                              void run(async () => {
                                const id = await upload<string>(
                                  "/work/resume",
                                  file,
                                );
                                const d = await load();
                                pick(d.applicants.find((x) => x.id === id));
                                notify(
                                  "Imported and saved. Verify the profile before linking a vacancy.",
                                );
                              });
                          }}
                        />
                      </label>
                      <button onClick={() => pick(null)}>+ Add manually</button>
                    </div>
                    {person !== undefined && (
                      <Editor
                        key={person?.id || "new"}
                        initial={person || blank}
                        save={saveProfile}
                        cancel={() => pick(undefined)}
                        busy={busy}
                      />
                    )}
                    {!people.length && <p>No applicants yet.</p>}
                    {people
                      .filter((p) => matches(p.name, p.email, p.skills))
                      .map((p) => (
                        <div className="hr-row" key={p.id}>
                          <div>
                            <strong>{p.name}</strong>
                            <small>
                              {p.email} · {p.phone}
                            </small>
                            {p.email &&
                              people.some(
                                (o) =>
                                  o.id !== p.id &&
                                  o.email.toLowerCase() ===
                                    p.email.toLowerCase(),
                              ) && <small>Possible duplicate email</small>}
                          </div>
                          <button
                            onClick={() => {
                              pick(p);
                              window.scrollTo(0, 0);
                            }}
                          >
                            View / edit
                          </button>
                          <button
                            onClick={() => {
                              goTo("AI Screening");
                              choose(p.id);
                            }}
                          >
                            Add application
                          </button>
                        </div>
                      ))}
                  </section>
                </>
              )}
              {page === "AI Screening" && (
                <>
                  {current ? (
                    <Review
                      key={current.id}
                      item={current}
                      title={title(current.vacancy_id)}
                      name={name(current.applicant_id)}
                      back={() => review("")}
                      busy={busy}
                      save={(stage, notes) =>
                        run(async () => {
                          await api("/work/applications/" + current.id, {
                            stage,
                            notes,
                            revision: current.revision,
                          });
                          await load();
                          review("");
                          notify("HR review saved.");
                        })
                      }
                    />
                  ) : (
                    <>
                      <section className="hr-panel">
                        <h2>New application</h2>
                        <p>
                          Verify the profile first. Evidence comes from the
                          saved skills, education and experience. HR makes all
                          decisions.
                        </p>
                        <div className="hr-row">
                          <select
                            aria-label="Applicant"
                            value={candidate}
                            onChange={(e) => choose(e.target.value)}
                          >
                            <option value="">Choose applicant</option>
                            {people.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} · {p.email}
                              </option>
                            ))}
                          </select>
                          <select
                            aria-label="Vacancy"
                            value={job}
                            onChange={(e) => select(e.target.value)}
                          >
                            <option value="">Choose open vacancy</option>
                            {open.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.title} ·{" "}
                                {v.details.request.trackingNo ||
                                  v.details.request.projectName}
                              </option>
                            ))}
                          </select>
                          <button
                            className="solid"
                            disabled={busy || !candidate || !job}
                            onClick={() =>
                              run(async () => {
                                const id = await api<string>(
                                  "/work/applications",
                                  {
                                    applicant: candidate,
                                    vacancy: job,
                                    screen,
                                  },
                                );
                                await load();
                                review(id);
                                filter("");
                                search("");
                              })
                            }
                          >
                            Create application
                          </button>
                        </div>
                        <label>
                          <input
                            type="checkbox"
                            checked={screen}
                            onChange={(e) => screening(e.target.checked)}
                          />{" "}
                          {data.live
                            ? "Send profile qualifications and criteria to Gemini"
                            : "Find matching phrases locally"}
                        </label>
                      </section>
                      {reviewList}
                    </>
                  )}
                </>
              )}
              {page === "Reports & Analytics" && (
                <section className="hr-panel">
                  <div className="hr-row">
                    <h2>Applications by stage</h2>
                    <button onClick={() => window.print()}>Print report</button>
                  </div>
                  {stages.map((s) => {
                    const n = apps.filter((a) => a.stage === s).length;
                    return (
                      <div key={s} className="hr-row">
                        <strong>{s}</strong>
                        <progress value={n} max={apps.length || 1} />
                        {n}
                      </div>
                    );
                  })}
                  <h2>Vacancy breakdown</h2>
                  {jobs
                    .filter((j) => j.state !== "Draft")
                    .map((j) => (
                      <div key={j.id} className="hr-row">
                        <strong>{j.title}</strong>
                        <span>
                          {apps.filter((a) => a.vacancy_id === j.id).length}{" "}
                          applications
                        </span>
                        <span>
                          {
                            apps.filter(
                              (a) =>
                                a.vacancy_id === j.id && a.stage === "Hired",
                            ).length
                          }{" "}
                          hired
                        </span>
                      </div>
                    ))}
                </section>
              )}
              {page === "Directory" && (
                <Directory
                  people={data.people}
                  projects={projects}
                  units={units}
                  busy={busy}
                  add={(path, body, form) =>
                    run(async () => {
                      await api(path, body);
                      await load();
                      form.reset();
                      notify("Directory updated.");
                    })
                  }
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function Details({ data }: { data: Record<string, any> }) {
  return (
    <details>
      <summary>Registration details</summary>
      {["request", "resource", "salary", "classification", "tracking"].map(
        (k) => (
          <div key={k}>
            <h3>{k}</h3>
            {Object.entries(data[k])
              .filter(([, v]) => String(v))
              .map(([field, v]) => (
                <p key={field}>
                  {field.replace(/[A-Z]/g, (x) => " " + x.toLowerCase())} ·{" "}
                  {String(v)}
                </p>
              ))}
          </div>
        ),
      )}
      <p>Interviewers · {data.interviewers.join(", ")}</p>
      <p>Assigned HR · {data.assignedPersonnel.join(", ")}</p>
    </details>
  );
}
function Editor({
  initial,
  save,
  cancel,
  busy,
}: {
  initial: Profile;
  save: (p: Profile) => void;
  cancel: () => void;
  busy: boolean;
}) {
  const [values, set] = useState(initial);
  return (
    <form
      className="hr-edit"
      onSubmit={(e) => {
        e.preventDefault();
        save(
          Object.fromEntries(
            Object.keys(blank).map((k) => [k, values[k as keyof Profile]]),
          ) as Profile,
        );
      }}
    >
      {(Object.keys(blank) as (keyof Profile)[]).map((k) => (
        <label key={k}>
          {k}
          {k === "name" ? " *" : ""}
          {["name", "email", "phone"].includes(k) ? (
            <input
              type={k === "email" ? "email" : "text"}
              required={k === "name"}
              value={values[k]}
              onChange={(e) => set({ ...values, [k]: e.target.value })}
            />
          ) : (
            <textarea
              rows={4}
              value={values[k]}
              onChange={(e) => set({ ...values, [k]: e.target.value })}
            />
          )}
        </label>
      ))}
      <div>
        <button disabled={busy} className="solid">
          Save applicant
        </button>{" "}
        <button type="button" onClick={cancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
function Review({
  item,
  name,
  title,
  back,
  save,
  busy,
}: {
  item: Application;
  name: string;
  title: string;
  back: () => void;
  save: (stage: string, notes: string) => void;
  busy: boolean;
}) {
  const [s, set] = useState(item.stage),
    [notes, write] = useState(item.notes);
  return (
    <section className="hr-panel">
      <button onClick={back}>Back to applications</button>
      <h2>
        {name} · {title}
      </h2>
      <p>
        Evidence reflects the profile at application time. Verify against the
        original resume. Missing evidence does not establish a lack of
        experience.
      </p>
      {!item.evidence.length && <p>Manual review requested.</p>}
      {item.evidence.map((x, i) => (
        <article key={i}>
          <small>{x.type}</small>
          <strong>{x.requirement}</strong>
          <blockquote>{x.quote || "No matching passage found"}</blockquote>
          <p>{x.explanation}</p>
        </article>
      ))}
      <label>
        HR notes
        <textarea
          rows={4}
          value={notes}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <div className="hr-row">
        <select
          aria-label="Application stage"
          value={s}
          onChange={(e) => set(e.target.value)}
        >
          {stages.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <button
          disabled={busy}
          className="solid"
          onClick={() => save(s, notes)}
        >
          Save review
        </button>
      </div>
    </section>
  );
}
function Directory({
  units,
  projects,
  people,
  add,
  busy,
}: {
  units: Item[];
  projects: Item[];
  people: Item[];
  busy: boolean;
  add: (path: string, data: unknown, form: HTMLFormElement) => void;
}) {
  return (
    <>
      {[units, projects, people].map((items, i) => (
        <section className="hr-panel" key={i}>
          <h2>{["Business units", "Projects", "HR accounts"][i]}</h2>
          {i < 2 && (
            <form
              className="hr-row"
              onSubmit={(e) => {
                e.preventDefault();
                add(
                  i ? "/projects" : "/business-units",
                  Object.fromEntries(new FormData(e.currentTarget)),
                  e.currentTarget,
                );
              }}
            >
              {i ? (
                <select
                  name="businessUnitId"
                  aria-label="Business unit"
                  required
                >
                  <option value="">Select unit</option>
                  {units.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input name="code" required placeholder="Unit code" />
              )}
              <input
                name="name"
                required
                placeholder={i ? "Project name" : "Business unit name"}
              />
              <button disabled={busy}>Add {i ? "project" : "unit"}</button>
            </form>
          )}
          {items.map((x) => (
            <div className="hr-row" key={x.id}>
              <strong>{x.name}</strong>
              <small>
                {(x as any).email ||
                  (x as any).businessUnitName ||
                  (x as any).code}
              </small>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
