import { api, upload, type Vacancy } from "./api/work";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  FileUp,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

type Props = {
  onCancel: () => void;
  saved: () => void;
  initial?: Vacancy;
  directory: {
    people: string[];
    businessUnits: string[];
    projects: string[];
    positions: string[];
  };
  actor: string;
  live: boolean;
};

type RequirementCategory = "Skills" | "Experience" | "Other Qualifications";

type Requirement = {
  id: number;
  category: RequirementCategory;
  description: string;
};

const sections = [
  "Upload Documents",
  "Review RRF Details",
  "HR Tracking",
  "Review & Submit",
];

const practices = [
  "Java",
  "C",
  "C++",
  "JavaScript",
  "Mobile",
  "Python",
  ".NET",
  "Quality Assurance",
  "Business Analysis",
  "Systems Analysis",
  "DevOps",
  "Cloud",
  "Other",
];

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  min,
  list,
  disabled = false,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  min?: string;
  list?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label className={`vf-field ${className ?? ""}`.trim()}>
      <span>
        {label}
        {required && <b className="vf-required"> *</b>}
      </span>
      <input
        type={type}
        list={list}
        value={value}
        required={required}
        min={min}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function SearchField({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
  className?: string;
}) {
  const id = `vf-list-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <>
      <TextField
        label={label}
        value={value}
        onChange={onChange}
        placeholder={placeholder ?? "Search or enter a name"}
        required={required}
        list={id}
        className={className}
      />
      <datalist id={id}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="vf-field vf-full">
      <span>
        {label}
        {required && <b className="vf-required"> *</b>}
      </span>
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function ChoiceGroup({
  label,
  options,
  selected,
  onChange,
  multiple = false,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (value: string[]) => void;
  multiple?: boolean;
}) {
  const toggle = (option: string) => {
    if (multiple) {
      onChange(
        selected.includes(option)
          ? selected.filter((x) => x !== option)
          : [...selected, option],
      );
    } else {
      onChange([option]);
    }
  };

  const groupName = `vf-choice-${label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <fieldset className="vf-choice-group">
      <legend>{label}</legend>
      <div className="vf-choice-list">
        {options.map((option) => (
          <label className="vf-choice" key={option}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={groupName}
              checked={selected.includes(option)}
              onChange={() => toggle(option)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function MultiEntry({
  label,
  values,
  setValues,
  placeholder,
}: {
  label: string;
  values: string[];
  setValues: (values: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const value = draft.trim();

    if (value && !values.includes(value)) {
      setValues([...values, value]);
    }

    setDraft("");
  };

  return (
    <div className="vf-field vf-full">
      <span>{label}</span>

      <div className="vf-repeat-row">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />

        <button type="button" className="vf-add" onClick={add}>
          <Plus size={15} /> Add
        </button>
      </div>

      <div className="vf-choice-list">
        {values.map((value) => (
          <span className="vf-file" key={value}>
            {value}
            <button
              type="button"
              className="vf-icon-action"
              onClick={() => setValues(values.filter((x) => x !== value))}
              aria-label={`Remove ${value}`}
            >
              <Trash2 size={14} />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

function PracticeSelector({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (value: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      practices.filter((practice) =>
        practice.toLowerCase().includes(search.toLowerCase()),
      ),
    [search],
  );

  const toggle = (practice: string) => {
    onChange(
      selected.includes(practice)
        ? selected.filter((x) => x !== practice)
        : [...selected, practice],
    );
  };

  return (
    <div className="vf-field vf-full vf-practice-selector">
      <span>Practice *</span>
      <small>
        Select one or more practices relevant to the requested position.
      </small>

      <button
        type="button"
        className="vf-practice-trigger"
        onClick={() => setOpen(true)}
        aria-expanded={open}
      >
        <span>
          {selected.length
            ? `${selected.length} practice(s) selected`
            : "Select practices"}
        </span>
        <ChevronDown size={17} />
      </button>

      {selected.length > 0 && (
        <div className="vf-practice-chips">
          {selected.map((practice) => (
            <span className="vf-file" key={practice}>
              {practice}
              <button
                type="button"
                className="vf-icon-action"
                aria-label={`Remove ${practice}`}
                onClick={() => toggle(practice)}
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className="vf-modal-backdrop" onMouseDown={() => setOpen(false)}>
          <div
            className="vf-practice-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vf-practice-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="vf-practice-modal-header">
              <div>
                <h3 id="vf-practice-title">Select Practices</h3>
                <p>Choose all practices applicable to this vacancy.</p>
              </div>
              <button
                type="button"
                className="vf-icon-action"
                onClick={() => setOpen(false)}
                aria-label="Close practice selector"
              >
                <X size={18} />
              </button>
            </div>

            <div className="vf-practice-search">
              <Search size={17} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search practices..."
                autoFocus
              />
            </div>

            <div className="vf-practice-options">
              {filtered.length ? (
                filtered.map((practice) => (
                  <label className="vf-choice" key={practice}>
                    <input
                      type="checkbox"
                      checked={selected.includes(practice)}
                      onChange={() => toggle(practice)}
                    />
                    <span>{practice}</span>
                  </label>
                ))
              ) : (
                <p className="vf-empty">No matching practices found.</p>
              )}
            </div>

            <div className="vf-practice-modal-footer">
              <span>{selected.length} selected</span>
              <button
                type="button"
                className="vf-primary"
                onClick={() => {
                  setOpen(false);
                  setSearch("");
                }}
              >
                Apply Selection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RequirementBuilder({
  title,
  description,
  requirements,
  onChange,
}: {
  title: string;
  description: string;
  requirements: Requirement[];
  onChange: (items: Requirement[]) => void;
}) {
  const categories: RequirementCategory[] = [
    "Skills",
    "Experience",
    "Other Qualifications",
  ];

  const addRequirement = () => {
    onChange([
      ...requirements,
      {
        id: Date.now() + Math.random(),
        category: "Skills",
        description: "",
      },
    ]);
  };

  const updateRequirement = (
    id: number,
    key: "category" | "description",
    value: string,
  ) => {
    onChange(
      requirements.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    );
  };

  const removeRequirement = (id: number) => {
    onChange(requirements.filter((item) => item.id !== id));
  };

  return (
    <div className="vf-repeat-block">
      <div className="vf-repeat-heading">
        <div>
          <h4>{title}</h4>
          <p>{description}</p>
        </div>

        <button type="button" className="vf-add" onClick={addRequirement}>
          <Plus size={15} /> Add requirement
        </button>
      </div>

      {requirements.map((item) => (
        <div className="vf-requirement-row" key={item.id}>
          <label className="vf-field">
            <span>Requirement Type</span>
            <select
              value={item.category}
              onChange={(e) =>
                updateRequirement(item.id, "category", e.target.value)
              }
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="vf-field">
            <span>
              Requirement Description{" "}
              {title.startsWith("Required") && (
                <b className="vf-required"> *</b>
              )}
            </span>
            <input
              required={title.startsWith("Required")}
              value={item.description}
              onChange={(e) =>
                updateRequirement(item.id, "description", e.target.value)
              }
              placeholder={
                item.category === "Skills"
                  ? "e.g. JavaScript, HTML, CSS"
                  : item.category === "Experience"
                    ? "e.g. 2–3 years of web development experience"
                    : "e.g. Bachelor’s degree in Computer Science"
              }
            />
          </label>

          <button
            type="button"
            className="vf-icon-action"
            onClick={() => removeRequirement(item.id)}
            aria-label="Remove requirement"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      {requirements.length === 0 && (
        <p className="vf-empty">
          No requirements added yet. Select Add Requirement to begin.
        </p>
      )}
    </div>
  );
}

export default function VacancyForm({
  onCancel,
  saved,
  initial,
  directory,
  actor,
  live,
}: Props) {
  const [step, setStep] = useState(initial ? 1 : 0);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const [request, setRequest] = useState({
    trackingNo: "",
    requestedBy: "",
    requestDate: "",
    engagement: "",
    sourcing: "Either",
    requestType: "New Requirement",
    replacementReasons: [] as string[],
    personToReplace: "",
    locations: [] as string[],
    otherLocations: [] as string[],
    projectName: "",
    businessUnit: "",
    projectDescription: "",
  });

  const [resource, setResource] = useState({
    title: "",
    seniority: "",
    practices: [] as string[],
    otherPractices: [] as string[],
    headcount: "1",
    startDate: "",
    duration: "",
    durationUnit: "Months",
  });

  const [mandatory, setMandatory] = useState<Requirement[]>([
    { id: 1, category: "Skills", description: "" },
  ]);

  const [preferred, setPreferred] = useState<Requirement[]>([
    { id: 2, category: "Experience", description: "" },
  ]);

  const [roleDescription, setRoleDescription] = useState("");

  const [salary, setSalary] = useState({
    min: "",
    max: "",
    currency: "PHP",
    period: "Month",
    inclusiveAllowance: "Yes",
    notes: "",
  });

  const [interviewers, setInterviewers] = useState<string[]>([""]);

  const [classification, setClassification] = useState({
    billing: "",
    budget: "",
    srb: "",
  });

  const [tracking, setTracking] = useState({
    personInCharge: "",
    receivedBy: "",
    receivedDate: "",
    notedBy: "",
    notedDate: "",
    remarks: "",
    status: "Open",
    priority: "Mid",
    statusReason: "",
  });

  const [record, setRecord] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<string>(initial?.details.source || "");
  const [assignedPersonnel, setAssignedPersonnel] = useState<string[]>(
    initial?.details.assignedPersonnel || [actor],
  );
  useEffect(() => {
    if (!initial) return;
    const d = initial.details;
    setRequest(d.request);
    setResource(d.resource);
    setMandatory(d.mandatory);
    setPreferred(d.preferred);
    setRoleDescription(d.roleDescription);
    setSalary(d.salary);
    setInterviewers(d.interviewers);
    setClassification(d.classification);
    setTracking(d.tracking);
  }, []);
  const details = () => ({
    request,
    resource,
    mandatory,
    preferred,
    roleDescription,
    salary,
    interviewers,
    classification,
    tracking,
    assignedPersonnel,
    source,
  });
  async function persist(state: string, data = details()) {
    const result = await api<Vacancy>("/work/vacancies", {
      id: record?.id,
      revision: record?.revision || 0,
      state,
      details: data,
    });
    setRecord(result);
  }
  async function extract(file: File) {
    setBusy(true);
    setNotice("");
    try {
      const d = await upload<any>("/work/extract", file);
      function merge<T extends object>(
        base: T,
        fields: Record<string, string>,
      ) {
        const copy = { ...base };
        for (const k in copy)
          if (typeof copy[k] === "string" && fields?.[k]?.trim())
            Object.assign(copy, { [k]: fields[k].trim() });
        return copy;
      }
      function items(list: Requirement[], fallback: Requirement[]) {
        return list?.length
          ? list.map((r, i) => ({
              id: i + 1,
              category: r.category || "Skills",
              description: r.description || "",
            }))
          : fallback;
      }
      const found: string[] = (d.practices || []).filter(Boolean);
      const other = found.filter((x) => !practices.includes(x));
      const places: string[] = (d.locations || []).filter(Boolean);
      const known = ["Alabang", "Makati", "Cebu", "Japan", "China"];
      const otherLocations = places.filter((x) => !known.includes(x));
      const data = {
        ...details(),
        source: file.name,
        request: {
          ...merge(request, d.request),
          locations: [
            ...places.filter((x) => known.includes(x)),
            ...(otherLocations.length ? ["Others"] : []),
          ],
          otherLocations,
          replacementReasons: d.replacementReasons || [],
        },
        resource: {
          ...merge(resource, d.resource),
          practices: [
            ...new Set([
              ...found.filter((x) => practices.includes(x)),
              ...(other.length ? ["Other"] : []),
            ]),
          ],
          otherPractices: other,
        },
        salary: merge(salary, d.salary),
        classification: merge(classification, d.classification),
        mandatory: items(d.mandatory, mandatory),
        preferred: items(d.preferred, preferred),
        roleDescription: d.roleDescription || "",
        interviewers: d.interviewers?.length ? d.interviewers : interviewers,
      };
      setRequest(data.request);
      setResource(data.resource);
      setMandatory(data.mandatory);
      setPreferred(data.preferred);
      setSalary(data.salary);
      setClassification(data.classification);
      setRoleDescription(data.roleDescription);
      setInterviewers(data.interviewers);
      setSource(file.name);
      setStep(1);
      await persist("Draft", data);
      setNotice(
        "Draft saved. Check all extracted fields against the approved RRF.",
      );
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const updateRequest = (key: string, value: string | string[]) => {
    setRequest((prev) => ({ ...prev, [key]: value }) as typeof prev);
  };

  const updateResource = (key: string, value: string | string[]) => {
    setResource((prev) => ({ ...prev, [key]: value }) as typeof prev);
  };

  const updateClassification = (key: string, value: string) => {
    setClassification((prev) => ({ ...prev, [key]: value }));
  };

  const updateTracking = (key: string, value: string) => {
    setTracking((prev) => ({ ...prev, [key]: value }));
  };

  const updateSalary = (key: string, value: string) => {
    setSalary((prev) => ({ ...prev, [key]: value }));
  };

  const updateList = (
    list: string[],
    setter: (value: string[]) => void,
    index: number,
    value: string,
  ) => {
    setter(list.map((item, i) => (i === index ? value : item)));
  };

  const addListItem = (list: string[], setter: (value: string[]) => void) => {
    setter([...list, ""]);
  };

  const removeListItem = (
    list: string[],
    setter: (value: string[]) => void,
    index: number,
  ) => {
    setter(list.length > 1 ? list.filter((_, i) => i !== index) : [""]);
  };

  const validateStep = (targetStep: number) => {
    if (targetStep === 1) {
      if (
        !request.requestedBy.trim() ||
        !request.requestDate ||
        !request.engagement ||
        !request.sourcing ||
        !request.projectName.trim() ||
        !request.businessUnit.trim()
      )
        return "Complete the required request information before continuing.";
      if (
        !resource.title.trim() ||
        resource.practices.length === 0 ||
        Number(resource.headcount) < 1 ||
        !resource.startDate
      )
        return "Enter the position title, at least one practice, a valid headcount, and the start date.";
      if (!mandatory.length || mandatory.some((x) => !x.description.trim()))
        return "Enter at least one required qualification and fill or remove empty entries.";
      if (!Number.isInteger(Number(resource.headcount)))
        return "Headcount must be a whole number.";
      if (Number(salary.min) < 0 || Number(salary.max) < 0)
        return "Enter nonnegative compensation amounts.";
      if (salary.min && salary.max && Number(salary.min) > Number(salary.max))
        return "The minimum compensation amount cannot exceed the maximum amount.";
    }
    if (targetStep === 2 && assignedPersonnel.length === 0)
      return "Assign at least one HR personnel to this vacancy.";
    return "";
  };

  const validateAll = () => {
    for (let i = 0; i < sections.length; i += 1) {
      const error = validateStep(i);
      if (error) {
        setStep(i);
        return error;
      }
    }

    return "";
  };

  const next = () => {
    const error = validateStep(step);

    if (error) {
      setNotice(error);
      return;
    }

    setNotice("");
    setStep((s) => Math.min(s + 1, sections.length - 1));
  };

  async function save(open: boolean) {
    if (open) {
      const error = validateAll();
      if (error) {
        setNotice(error);
        return;
      }
    }
    setBusy(true);
    try {
      await persist(open ? "Open" : "Draft");
      if (open) saved();
      else setNotice("Draft saved to PostgreSQL.");
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="vf-page">
      <div className="vf-topline">
        <button className="vf-back" onClick={onCancel}>
          <ArrowLeft size={16} /> Back to Job Vacancies
        </button>
        <span className="vf-draft-tag">Approved RRF intake</span>
      </div>

      <section className="vf-card">
        <div className="vf-intro">
          <div>
            <span className="vf-eyebrow">
              RESOURCE REQUIREMENT REGISTRATION
            </span>
            <h2>Register Approved RRF</h2>
            <p>
              Upload the approved RRF and review its information before
              registering the vacancy.
            </p>
          </div>
        </div>

        <div className="vf-instructions">
          <strong>How this process works</strong>
          <p>
            BU Managers prepare and obtain approval for the RRF before
            submitting it to HR. HR uploads the document, reviews the extracted
            information, and registers one vacancy for each RRF.
          </p>
        </div>

        <div className="vf-progress">
          <div className="vf-progress-track">
            <span
              style={{
                width: `${((step + 1) / sections.length) * 100}%`,
              }}
            />
          </div>

          <div className="vf-steps">
            {sections.map((name, i) => (
              <button
                key={name}
                className={`vf-step ${
                  i === step ? "current" : ""
                } ${i < step ? "done" : ""}`}
                onClick={() => {
                  if (i <= step) setStep(i);
                }}
              >
                <span>{i < step ? <Check size={14} /> : i + 1}</span>
                <small>{name}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="vf-section-heading">
          <div>
            <span>SECTION {String(step + 1).padStart(2, "0")} OF 04</span>
            <h3>{sections[step]}</h3>
          </div>
          <span className="vf-step-count">{step + 1} / 4</span>
        </div>

        {/* STEP 1: REQUEST INFORMATION */}
        {step === 0 && (
          <div className="vf-stack">
            {record ? (
              <p>
                Saved draft · {source || "Manual entry"}. Continue to review.
              </p>
            ) : (
              <>
                <label className="vf-document-upload">
                  <FileUp size={24} />
                  <strong>
                    {busy ? "Processing…" : "Select approved RRF"}
                  </strong>
                  <small>
                    PDF, XLSX or DOCX · 5 MB maximum ·{" "}
                    {live
                      ? "Document text will be sent to Gemini."
                      : "Local mode reads labeled fields only."}
                  </small>
                  <input
                    type="file"
                    disabled={busy}
                    accept=".pdf,.docx,.xlsx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) void extract(file);
                    }}
                  />
                  <span className="vf-document-action">Choose file</span>
                </label>
                <small>
                  Only extracted fields and the file name are saved. For manual
                  entry, select Next Section.
                </small>
              </>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="vf-grid">
            <TextField
              label="Tracking No. (RD use)"
              value={request.trackingNo}
              onChange={(v) => updateRequest("trackingNo", v)}
              placeholder="Assigned by RD"
            />

            <SearchField
              label="Requested By"
              value={request.requestedBy}
              onChange={(v) => updateRequest("requestedBy", v)}
              options={directory.people}
              required
            />

            <TextField
              label="Date of Request"
              type="date"
              value={request.requestDate}
              onChange={(v) => updateRequest("requestDate", v)}
              required
            />

            <ChoiceGroup
              label="Type of Engagement *"
              options={["Permanent", "Temporary (Consultant)", "OJT"]}
              selected={request.engagement ? [request.engagement] : []}
              onChange={(v) => updateRequest("engagement", v[0] ?? "")}
            />

            <ChoiceGroup
              label="Type of Sourcing *"
              options={["Internal Sourcing", "External Sourcing", "Either"]}
              selected={request.sourcing ? [request.sourcing] : []}
              onChange={(v) => updateRequest("sourcing", v[0] ?? "")}
            />

            <ChoiceGroup
              label="Type of Request"
              options={["New Requirement", "Replacement"]}
              selected={[request.requestType]}
              onChange={(v) => updateRequest("requestType", v[0])}
            />

            {request.requestType === "Replacement" && (
              <>
                <ChoiceGroup
                  label="Replacement Due To"
                  options={["Promotion", "Attrition", "Backfill", "Transfer"]}
                  selected={request.replacementReasons}
                  onChange={(v) => updateRequest("replacementReasons", v)}
                  multiple
                />

                <SearchField
                  label="Person to Replace"
                  value={request.personToReplace}
                  onChange={(v) => updateRequest("personToReplace", v)}
                  options={directory.people}
                />
              </>
            )}

            <ChoiceGroup
              label="Location Assignment"
              options={[
                "Alabang",
                "Makati",
                "Cebu",
                "Japan",
                "China",
                "Others",
              ]}
              selected={request.locations}
              onChange={(v) => updateRequest("locations", v)}
              multiple
            />

            {request.locations.includes("Others") && (
              <MultiEntry
                label="Other Locations"
                values={request.otherLocations}
                setValues={(v) => updateRequest("otherLocations", v)}
                placeholder="Enter a location and press Add"
              />
            )}

            <SearchField
              label="Project Name"
              value={request.projectName}
              onChange={(v) => updateRequest("projectName", v)}
              options={directory.projects}
              required
            />

            <SearchField
              label="Business Unit"
              value={request.businessUnit}
              onChange={(v) => updateRequest("businessUnit", v)}
              options={directory.businessUnits}
              required
            />

            <TextArea
              label="Project Description"
              value={request.projectDescription}
              onChange={(v) => updateRequest("projectDescription", v)}
              placeholder="Briefly describe the project or business need."
            />
          </div>
        )}

        {/* STEP 2: RESOURCE REQUIREMENTS */}
        {step === 1 && (
          <div className="vf-grid">
            <SearchField
              label="Position Title / Services Required"
              className="vf-position-title-field"
              value={resource.title}
              onChange={(v) => updateResource("title", v)}
              options={directory.positions}
              required
            />

            <label className="vf-field vf-seniority-field">
              <span>Seniority Level</span>
              <select
                value={resource.seniority}
                onChange={(e) => updateResource("seniority", e.target.value)}
              >
                <option value="">Select level</option>
                {["Junior", "Intermediate", "Senior", "Lead"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <PracticeSelector
              selected={resource.practices}
              onChange={(v) => updateResource("practices", v)}
            />

            {resource.practices.includes("Other") && (
              <MultiEntry
                label="Other Practices"
                values={resource.otherPractices}
                setValues={(v) => updateResource("otherPractices", v)}
                placeholder="Enter another practice"
              />
            )}

            <TextField
              label="Number of Resources Needed"
              type="number"
              min="1"
              value={resource.headcount}
              onChange={(v) => updateResource("headcount", v)}
              required
            />

            <TextField
              label="Start Date"
              type="date"
              value={resource.startDate}
              onChange={(v) => updateResource("startDate", v)}
              required
            />

            <TextField
              label="Duration"
              type="number"
              min="1"
              value={resource.duration}
              onChange={(v) => updateResource("duration", v)}
              placeholder="e.g. 2"
            />

            <label className="vf-field">
              <span>Duration Unit</span>
              <select
                value={resource.durationUnit}
                onChange={(e) => updateResource("durationUnit", e.target.value)}
              >
                {["Days", "Weeks", "Months", "Years"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* STEP 3: QUALIFICATIONS */}
        {step === 1 && (
          <div className="vf-stack vf-qualification-section">
            <p className="vf-section-description">
              Add each qualification separately and classify it as a skill,
              experience requirement, or other qualification. Required items are
              used as mandatory screening criteria. Preferred items are
              additional advantages.
            </p>

            <RequirementBuilder
              title="Required Qualifications *"
              description="Qualifications applicants are expected to meet."
              requirements={mandatory}
              onChange={setMandatory}
            />

            <RequirementBuilder
              title="Preferred Qualifications"
              description="Additional qualifications that are advantageous."
              requirements={preferred}
              onChange={setPreferred}
            />

            <TextArea
              label="Role / Job Description"
              value={roleDescription}
              onChange={setRoleDescription}
              placeholder="Describe the responsibilities, scope, and expected deliverables."
            />
          </div>
        )}

        {/* STEP 4: COMPENSATION & INTERVIEW */}
        {step === 1 && (
          <div className="vf-stack vf-compensation-section">
            <div className="vf-repeat-block">
              <h4>Expected Salary / Billing Range</h4>

              <div className="vf-grid">
                <TextField
                  label="Minimum Amount"
                  type="number"
                  min="0"
                  value={salary.min}
                  onChange={(v) => updateSalary("min", v)}
                  placeholder="e.g. 25000"
                />

                <TextField
                  label="Maximum Amount"
                  type="number"
                  min="0"
                  value={salary.max}
                  onChange={(v) => updateSalary("max", v)}
                  placeholder="e.g. 35000"
                />

                <label className="vf-field">
                  <span>Currency</span>
                  <select
                    value={salary.currency}
                    onChange={(e) => updateSalary("currency", e.target.value)}
                  >
                    <option>PHP</option>
                    <option>USD</option>
                    <option>JPY</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className="vf-field">
                  <span>Billing Period</span>
                  <select
                    value={salary.period}
                    onChange={(e) => updateSalary("period", e.target.value)}
                  >
                    {["Day", "Week", "Month", "Year"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>

                <ChoiceGroup
                  label="Inclusive of Allowances?"
                  options={["Yes", "No"]}
                  selected={[salary.inclusiveAllowance]}
                  onChange={(v) =>
                    updateSalary("inclusiveAllowance", v[0] ?? "Yes")
                  }
                />

                <TextArea
                  label="Compensation Notes"
                  value={salary.notes}
                  onChange={(v) => updateSalary("notes", v)}
                  placeholder="Additional compensation details"
                />
              </div>
            </div>

            <div className="vf-repeat-block">
              <div className="vf-repeat-heading">
                <div>
                  <h4>Designated Interviewer(s) from BU</h4>
                  <p>
                    Search the employee list or enter a name manually. Multiple
                    interviewers are supported.
                  </p>
                </div>

                <button
                  type="button"
                  className="vf-add"
                  onClick={() => addListItem(interviewers, setInterviewers)}
                >
                  <Plus size={15} /> Add interviewer
                </button>
              </div>

              {interviewers.map((v, i) => (
                <div className="vf-repeat-row" key={i}>
                  <input
                    list="vf-interviewer-directory"
                    value={v}
                    onChange={(e) =>
                      updateList(
                        interviewers,
                        setInterviewers,
                        i,
                        e.target.value,
                      )
                    }
                    placeholder="Search or enter interviewer name"
                  />

                  <button
                    type="button"
                    className="vf-icon-action"
                    onClick={() =>
                      removeListItem(interviewers, setInterviewers, i)
                    }
                    aria-label="Remove interviewer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              <datalist id="vf-interviewer-directory">
                {directory.people.map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </div>
          </div>
        )}

        {/* STEP 5: APPROVALS & CLASSIFICATION */}
        {step === 1 && (
          <div className="vf-stack vf-classification-section">
            <div className="vf-grid">
              <ChoiceGroup
                label="Billing Classification"
                options={["Billable (RMM)", "Non-Billable (DevGen)"]}
                selected={
                  classification.billing ? [classification.billing] : []
                }
                onChange={(v) => updateClassification("billing", v[0] ?? "")}
              />

              <ChoiceGroup
                label="Budget Classification"
                options={["Budgeted", "Non-Budgeted"]}
                selected={classification.budget ? [classification.budget] : []}
                onChange={(v) => updateClassification("budget", v[0] ?? "")}
              />

              <ChoiceGroup
                label="SRB Approved?"
                options={["Yes", "No"]}
                selected={classification.srb ? [classification.srb] : []}
                onChange={(v) => updateClassification("srb", v[0] ?? "")}
              />
            </div>
          </div>
        )}

        {/* STEP 6: INTERNAL TRACKING */}
        {step === 2 && (
          <div className="vf-stack">
            <div className="vf-notice">
              Recorded by {actor}. Changes are logged under your account.
            </div>
            <label className="vf-field">
              Assigned HR personnel *
              <select
                value={assignedPersonnel[0] || ""}
                onChange={(e) => setAssignedPersonnel([e.target.value])}
              >
                {[
                  ...new Set([
                    actor,
                    ...directory.people,
                    ...assignedPersonnel,
                  ]),
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <div className="vf-grid">
              <SearchField
                label="Person-in-Charge (RD)"
                value={tracking.personInCharge}
                onChange={(v) => updateTracking("personInCharge", v)}
                options={directory.people}
              />

              <SearchField
                label="Received By"
                value={tracking.receivedBy}
                onChange={(v) => updateTracking("receivedBy", v)}
                options={directory.people}
              />

              <TextField
                label="Received Date"
                type="date"
                value={tracking.receivedDate}
                onChange={(v) => updateTracking("receivedDate", v)}
              />

              <SearchField
                label="Noted By"
                value={tracking.notedBy}
                onChange={(v) => updateTracking("notedBy", v)}
                options={directory.people}
              />

              <TextField
                label="Noted Date"
                type="date"
                value={tracking.notedDate}
                onChange={(v) => updateTracking("notedDate", v)}
              />

              <label className="vf-field">
                <span>Status (RD tracking)</span>
                <input type="text" value="Open" disabled readOnly />
                <small>
                  New vacancies are automatically assigned Open status. Status
                  changes are available when editing an existing vacancy.
                </small>
              </label>

              <label className="vf-field">
                <span>Priority</span>
                <select
                  value={tracking.priority}
                  onChange={(e) => updateTracking("priority", e.target.value)}
                >
                  {["High", "Mid", "Low"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <TextArea
                label="Remarks"
                value={tracking.remarks}
                onChange={(v) => updateTracking("remarks", v)}
                placeholder="Internal RD notes"
              />
            </div>
          </div>
        )}

        {/* STEP 4: REVIEW & SUBMIT */}
        {step === 3 && (
          <div className="vf-review-summary">
            <div className="vf-review-intro">
              <h4>Review Registration Details</h4>
              <p>
                Review the information below before submitting the approved RRF
                for registration.
              </p>
            </div>

            <section className="vf-review-section">
              <div className="vf-review-section-heading">
                <h4>RRF source</h4>
              </div>
              <div className="vf-review-grid">
                <div>
                  <span>Completed and Approved RRF</span>
                  <strong>{source || "Manual entry"}</strong>
                </div>
              </div>
            </section>

            <section className="vf-review-section">
              <div className="vf-review-section-heading">
                <h4>Request Information</h4>
                <button
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setStep(1);
                  }}
                >
                  Edit
                </button>
              </div>
              <div className="vf-review-grid">
                <div>
                  <span>Tracking No.</span>
                  <strong>{request.trackingNo || "—"}</strong>
                </div>
                <div>
                  <span>Requested By</span>
                  <strong>{request.requestedBy || "—"}</strong>
                </div>
                <div>
                  <span>Date of Request</span>
                  <strong>{request.requestDate || "—"}</strong>
                </div>
                <div>
                  <span>Type of Engagement</span>
                  <strong>{request.engagement || "—"}</strong>
                </div>
                <div>
                  <span>Type of Sourcing</span>
                  <strong>{request.sourcing || "—"}</strong>
                </div>
                <div>
                  <span>Type of Request</span>
                  <strong>{request.requestType || "—"}</strong>
                </div>
                {request.requestType === "Replacement" && (
                  <>
                    <div>
                      <span>Replacement Due To</span>
                      <strong>
                        {request.replacementReasons.join(", ") || "—"}
                      </strong>
                    </div>
                    <div>
                      <span>Person to Replace</span>
                      <strong>{request.personToReplace || "—"}</strong>
                    </div>
                  </>
                )}
                <div>
                  <span>Location Assignment</span>
                  <strong>
                    {[...request.locations, ...request.otherLocations].join(
                      ", ",
                    ) || "—"}
                  </strong>
                </div>
                <div>
                  <span>Project Name</span>
                  <strong>{request.projectName || "—"}</strong>
                </div>
                <div>
                  <span>Business Unit</span>
                  <strong>{request.businessUnit || "—"}</strong>
                </div>
                <div className="vf-review-full">
                  <span>Project Description</span>
                  <strong>{request.projectDescription || "—"}</strong>
                </div>
              </div>
            </section>

            <section className="vf-review-section">
              <div className="vf-review-section-heading">
                <h4>Resource Requirements & Qualifications</h4>
                <button
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setStep(1);
                  }}
                >
                  Edit
                </button>
              </div>
              <div className="vf-review-grid">
                <div>
                  <span>Position Title / Services Required</span>
                  <strong>{resource.title || "—"}</strong>
                </div>
                <div>
                  <span>Seniority Level</span>
                  <strong>{resource.seniority || "—"}</strong>
                </div>
                <div>
                  <span>Practice</span>
                  <strong>
                    {[
                      ...resource.practices.filter((x) => x !== "Other"),
                      ...resource.otherPractices,
                    ].join(", ") || "—"}
                  </strong>
                </div>
                <div>
                  <span>Number of Resources Needed</span>
                  <strong>{resource.headcount || "—"}</strong>
                </div>
                <div>
                  <span>Start Date</span>
                  <strong>{resource.startDate || "—"}</strong>
                </div>
                <div>
                  <span>Duration</span>
                  <strong>
                    {resource.duration
                      ? `${resource.duration} ${resource.durationUnit}`
                      : "—"}
                  </strong>
                </div>
                <div className="vf-review-full">
                  <span>Required Qualifications</span>
                  <strong>
                    {mandatory
                      .filter((x) => x.description.trim())
                      .map((x) => `${x.category}: ${x.description}`)
                      .join(" · ") || "—"}
                  </strong>
                </div>
                <div className="vf-review-full">
                  <span>Preferred Qualifications</span>
                  <strong>
                    {preferred
                      .filter((x) => x.description.trim())
                      .map((x) => `${x.category}: ${x.description}`)
                      .join(" · ") || "—"}
                  </strong>
                </div>
                <div className="vf-review-full">
                  <span>Role / Job Description</span>
                  <strong>{roleDescription || "—"}</strong>
                </div>
              </div>
            </section>

            <section className="vf-review-section">
              <div className="vf-review-section-heading">
                <h4>Compensation, Interview & Classification</h4>
                <button
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setStep(1);
                  }}
                >
                  Edit
                </button>
              </div>
              <div className="vf-review-grid">
                <div>
                  <span>Expected Salary / Billing Range</span>
                  <strong>
                    {salary.min || salary.max
                      ? `${salary.currency} ${salary.min || "—"} – ${salary.max || "—"} / ${salary.period}`
                      : "—"}
                  </strong>
                </div>
                <div>
                  <span>Inclusive of Allowances</span>
                  <strong>{salary.inclusiveAllowance}</strong>
                </div>
                <div>
                  <span>Compensation Notes</span>
                  <strong>{salary.notes || "—"}</strong>
                </div>
                <div>
                  <span>Designated Interviewer(s) from BU</span>
                  <strong>
                    {interviewers.filter(Boolean).join(", ") || "—"}
                  </strong>
                </div>
                <div>
                  <span>Billing Classification</span>
                  <strong>{classification.billing || "—"}</strong>
                </div>
                <div>
                  <span>Budget Classification</span>
                  <strong>{classification.budget || "—"}</strong>
                </div>
                <div>
                  <span>SRB Approved?</span>
                  <strong>{classification.srb || "—"}</strong>
                </div>
              </div>
            </section>

            <section className="vf-review-section">
              <div className="vf-review-section-heading">
                <h4>HR Tracking</h4>
                <button
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setStep(2);
                  }}
                >
                  Edit
                </button>
              </div>
              <div className="vf-review-grid">
                <div>
                  <span>Assigned HR Personnel</span>
                  <strong>{assignedPersonnel.join(", ") || "—"}</strong>
                </div>
                <div>
                  <span>Person-in-Charge</span>
                  <strong>{tracking.personInCharge || "—"}</strong>
                </div>
                <div>
                  <span>Received By</span>
                  <strong>{tracking.receivedBy || "—"}</strong>
                </div>
                <div>
                  <span>Received Date</span>
                  <strong>{tracking.receivedDate || "—"}</strong>
                </div>
                <div>
                  <span>Noted By</span>
                  <strong>{tracking.notedBy || "—"}</strong>
                </div>
                <div>
                  <span>Noted Date</span>
                  <strong>{tracking.notedDate || "—"}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>{tracking.status}</strong>
                </div>
                <div>
                  <span>Priority</span>
                  <strong>{tracking.priority}</strong>
                </div>
                <div className="vf-review-full">
                  <span>Remarks</span>
                  <strong>{tracking.remarks || "—"}</strong>
                </div>
              </div>
            </section>
          </div>
        )}

        {notice && (
          <div className="vf-notice" role="status">
            {notice}
          </div>
        )}

        <div className="vf-footer">
          <button
            type="button"
            className="vf-secondary"
            onClick={
              step === 0
                ? onCancel
                : () => {
                    setNotice("");
                    setStep((s) => s - 1);
                  }
            }
          >
            {step === 0 ? "Cancel" : "Previous"}
          </button>

          <button
            type="button"
            className="vf-save"
            disabled={busy}
            onClick={() => save(false)}
          >
            Save Draft
          </button>

          {step < sections.length - 1 ? (
            <button
              type="button"
              className="vf-primary"
              disabled={busy}
              onClick={next}
            >
              Next Section <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="vf-primary"
              disabled={busy}
              onClick={() => save(true)}
            >
              Confirm & Open Vacancy <Check size={16} />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
