import { useEffect, useMemo, useState } from 'react';

import { organizationApi } from './api/organizationApi';

import type {
  BusinessUnitResponse,
  ProjectResponse,
} from './types/organization';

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
} from 'lucide-react';

type Props = {
  onCancel: () => void;
};

type RequirementCategory = 'Skills' | 'Experience' | 'Other Qualifications';

type Requirement = {
  id: number;
  category: RequirementCategory;
  description: string;
};

const sections = [
  'Request Information',
  'Resource Requirements',
  'Qualifications & Role',
  'Compensation & Interview',
  'Approvals & Classification',
  'Internal Tracking',
];

const practices = [
  'Java',
  'C',
  'C++',
  'JavaScript',
  'Mobile',
  'Python',
  '.NET',
  'Quality Assurance',
  'Business Analysis',
  'Systems Analysis',
  'DevOps',
  'Cloud',
  'Other',
];

const directory = {
  people: [
    'Alex Santos',
    'Maria Dela Cruz',
    'Juan Reyes',
    'Patricia Garcia',
    'Miguel Ramos',
  ],
  positions: [
    'JavaScript Developer / Programmer',
    'Software Engineer',
    'QA Engineer',
    'Business Analyst',
    'Systems Analyst',
    'Application Support',
  ],
};

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
  min,
  list,
  disabled = false,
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
}) {
  return (
    <label className="vf-field">
      <span>
        {label}
        {required && <b className="vf-required"> *</b>}
      </span>
      <input
        type={type}
        list={list}
        value={value}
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
}) {
  const id = `vf-list-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <>
      <TextField
        label={label}
        value={value}
        onChange={onChange}
        placeholder={placeholder ?? 'Search or enter a name'}
        required={required}
        list={id}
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
    .replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <fieldset className="vf-choice-group">
      <legend>{label}</legend>
      <div className="vf-choice-list">
        {options.map((option) => (
          <label className="vf-choice" key={option}>
            <input
              type={multiple ? 'checkbox' : 'radio'}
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
  const [draft, setDraft] = useState('');

  const add = () => {
    const value = draft.trim();

    if (value && !values.includes(value)) {
      setValues([...values, value]);
    }

    setDraft('');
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
            if (e.key === 'Enter') {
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
              onClick={() =>
                setValues(values.filter((x) => x !== value))
              }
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
  const [search, setSearch] = useState('');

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
            : 'Select practices'}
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
                  setSearch('');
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
    'Skills',
    'Experience',
    'Other Qualifications',
  ];

  const addRequirement = () => {
    onChange([
      ...requirements,
      {
        id: Date.now() + Math.random(),
        category: 'Skills',
        description: '',
      },
    ]);
  };

  const updateRequirement = (
    id: number,
    key: 'category' | 'description',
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
                updateRequirement(item.id, 'category', e.target.value)
              }
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="vf-field">
            <span>Requirement Description</span>
            <input
              value={item.description}
              onChange={(e) =>
                updateRequirement(item.id, 'description', e.target.value)
              }
              placeholder={
                item.category === 'Skills'
                  ? 'e.g. JavaScript, HTML, CSS'
                  : item.category === 'Experience'
                    ? 'e.g. 2–3 years of web development experience'
                    : 'e.g. Bachelor’s degree in Computer Science'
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

export default function VacancyForm({ onCancel }: Props) {
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState('');

  const [request, setRequest] = useState({
    trackingNo: '',
    requestedBy: '',
    requestDate: '',
    engagement: '',
    sourcing: 'Either',
    requestType: 'New Requirement',
    replacementReasons: [] as string[],
    personToReplace: '',
    locations: [] as string[],
    otherLocations: [] as string[],
    businessUnitId: '',
    projectId: '',
    projectName: '',
    businessUnit: '',
    projectDescription: '',
  });

  const [businessUnits, setBusinessUnits] = useState<BusinessUnitResponse[]>([]);
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [loadingBusinessUnits, setLoadingBusinessUnits] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [businessUnitError, setBusinessUnitError] = useState('');
  const [projectError, setProjectError] = useState('');
  const [unitRetry, setUnitRetry] = useState(0);
  const [projectRetry, setProjectRetry] = useState(0);

  const [resource, setResource] = useState({
    title: '',
    seniority: '',
    practices: [] as string[],
    otherPractices: [] as string[],
    headcount: '1',
    startDate: '',
    duration: '',
    durationUnit: 'Months',
  });

  const [mandatory, setMandatory] = useState<Requirement[]>([
    { id: 1, category: 'Skills', description: '' },
  ]);

  const [preferred, setPreferred] = useState<Requirement[]>([
    { id: 2, category: 'Experience', description: '' },
  ]);

  const [roleDescription, setRoleDescription] = useState('');

  const [salary, setSalary] = useState({
    min: '',
    max: '',
    currency: 'PHP',
    period: 'Month',
    inclusiveAllowance: 'Yes',
    notes: '',
  });

  const [interviewers, setInterviewers] = useState<string[]>(['']);

  const [classification, setClassification] = useState({
    billing: '',
    budget: '',
    srb: '',
  });


  const [tracking, setTracking] = useState({
    personInCharge: '',
    receivedBy: '',
    receivedDate: '',
    notedBy: '',
    notedDate: '',
    remarks: '',
    status: 'Open',
    priority: 'Mid',
    statusReason: '',
  });

  const [rrfFile, setRrfFile] = useState<File | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingBusinessUnits(true);
    setBusinessUnitError('');

    organizationApi.getBusinessUnits(true, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setBusinessUnits(data);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setBusinessUnits([]);
        setBusinessUnitError(error instanceof Error
          ? error.message : 'Unable to load business units.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingBusinessUnits(false);
      });

    return () => controller.abort();
  }, [unitRetry]);

  useEffect(() => {
    const businessUnitId = request.businessUnitId;
    if (!businessUnitId) {
      setProjects([]);
      setProjectError('');
      setLoadingProjects(false);
      return;
    }

    const controller = new AbortController();
    setProjects([]);
    setLoadingProjects(true);
    setProjectError('');

    organizationApi.getProjects(businessUnitId, true, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setProjects(data);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setProjects([]);
        setProjectError(error instanceof Error
          ? error.message : 'Unable to load projects.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingProjects(false);
      });

    return () => controller.abort();
  }, [request.businessUnitId, projectRetry]);

  const handleBusinessUnitChange = (id: string) => {
    if (id === request.businessUnitId) return;
    const selectedUnit = businessUnits.find((unit) => unit.id === id);
    setProjects([]);
    setProjectError('');
    setLoadingProjects(Boolean(selectedUnit));
    setRequest((prev) => ({
      ...prev,
      businessUnitId: selectedUnit?.id ?? '',
      businessUnit: selectedUnit?.name ?? '',
      projectId: '',
      projectName: '',
      projectDescription: '',
    }));
  };

  const handleProjectChange = (id: string) => {
    const selectedProject = projects.find((project) =>
      project.id === id && project.businessUnitId === request.businessUnitId,
    );
    setRequest((prev) => ({
      ...prev,
      projectId: selectedProject?.id ?? '',
      projectName: selectedProject?.name ?? '',
      projectDescription: selectedProject?.description ?? '',
    }));
  };

  const updateRequest = (
    key: string,
    value: string | string[],
  ) => {
    setRequest((prev) => ({ ...prev, [key]: value } as typeof prev));
  };

  const updateResource = (
    key: string,
    value: string | string[],
  ) => {
    setResource((prev) => ({ ...prev, [key]: value } as typeof prev));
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

  const addListItem = (
    list: string[],
    setter: (value: string[]) => void,
  ) => {
    setter([...list, '']);
  };

  const removeListItem = (
    list: string[],
    setter: (value: string[]) => void,
    index: number,
  ) => {
    setter(
      list.length > 1
        ? list.filter((_, i) => i !== index)
        : [''],
    );
  };

  const validateStep = (targetStep: number) => {
    if (
      targetStep === 0 &&
      (
        !request.requestedBy.trim() ||
        !request.requestDate ||
        !request.engagement ||
        !request.sourcing ||
        loadingBusinessUnits ||
        loadingProjects ||
        Boolean(businessUnitError) ||
        Boolean(projectError) ||
        !request.businessUnitId ||
        !request.projectId ||
        !businessUnits.some((unit) => unit.id === request.businessUnitId) ||
        !projects.some((project) =>
          project.id === request.projectId &&
          project.businessUnitId === request.businessUnitId,
        )
      )
    ) {
      return 'Complete the required request information before continuing.';
    }

    if (
      targetStep === 1 &&
      (
        !resource.title.trim() ||
        resource.practices.length === 0 ||
        Number(resource.headcount) < 1 ||
        !resource.startDate
      )
    ) {
      return 'Enter the position title, at least one practice, a valid headcount, and the start date.';
    }

    if (
      targetStep === 3 &&
      salary.min &&
      salary.max &&
      Number(salary.min) > Number(salary.max)
    ) {
      return 'The minimum compensation amount cannot exceed the maximum amount.';
    }

    return '';
  };

  const validateAll = () => {
    for (let i = 0; i <= 3; i += 1) {
      const error = validateStep(i);
      if (error) {
        setStep(i);
        return error;
      }
    }

    const emptyMandatory = mandatory.some(
      (item) => !item.description.trim(),
    );

    if (emptyMandatory) {
      setStep(2);
      return 'Complete or remove all empty required qualification entries.';
    }

    const emptyPreferred = preferred.some(
      (item) => !item.description.trim(),
    );

    if (emptyPreferred) {
      setStep(2);
      return 'Complete or remove all empty preferred qualification entries.';
    }

    return '';
  };

  const next = () => {
    const error = validateStep(step);

    if (error) {
      setNotice(error);
      return;
    }

    setNotice('');
    setStep((s) => Math.min(s + 1, sections.length - 1));
  };

  const saveDraft = () => {
    setNotice(
      'Draft captured in this browser prototype. It has not been saved to a server.',
    );
  };

  const submit = () => {
    const error = validateAll();

    if (error) {
      setNotice(error);
      return;
    }

    setNotice(
      'Submission preview completed. Backend storage and approval routing are not connected yet.',
    );
  };

  return (
    <div className="vf-page">
      <div className="vf-topline">
        <button className="vf-back" onClick={onCancel}>
          <ArrowLeft size={16} /> Back to Job Vacancies
        </button>
        <span className="vf-draft-tag">Vacancy request form</span>
      </div>

      <section className="vf-card">
        <div className="vf-intro">
          <div>
            <span className="vf-eyebrow">RESOURCE REQUISITION</span>
            <h2>Create Job Vacancy</h2>
            <p>
              Complete the request details. Fields marked with * are
              required to proceed.
            </p>
          </div>

          <label className="vf-upload">
            <FileUp size={17} /> Attach RRF
            <input
              type="file"
              accept=".pdf,.doc,.docx,.xlsx"
              onChange={(e) =>
                setRrfFile(e.target.files?.[0] ?? null)
              }
            />
          </label>
        </div>

        <div className="vf-instructions">
          <strong>Resource Request Guidelines</strong>
          <p>
            This form is used to request Permanent or Temporary
            resources and is subject to Resource Development Manager
            approval.
          </p>
          <p>
            Complete the required information below and submit the
            request through the designated HR/RD process.
          </p>
          <p>
            <strong>Email subject format:</strong> Request for Permanent
            / Temporary [Practice] resource
          </p>
        </div>

        {rrfFile && (
          <div className="vf-file">
            <CheckCircle2 size={16} /> {rrfFile.name}
          </div>
        )}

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
                  i === step ? 'current' : ''
                } ${i < step ? 'done' : ''}`}
                onClick={() => {
                  if (i <= step) setStep(i);
                }}
              >
                <span>
                  {i < step ? <Check size={14} /> : i + 1}
                </span>
                <small>{name}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="vf-section-heading">
          <div>
            <span>
              SECTION {String(step + 1).padStart(2, '0')} OF 06
            </span>
            <h3>{sections[step]}</h3>
          </div>
          <span className="vf-step-count">{step + 1} / 6</span>
        </div>

        {/* STEP 1: REQUEST INFORMATION */}
        {step === 0 && (
          <div className="vf-grid">
            <TextField
              label="Tracking No. (RD use)"
              value={request.trackingNo}
              onChange={(v) => updateRequest('trackingNo', v)}
              placeholder="Assigned by RD"
            />

            <SearchField
              label="Requested By *"
              value={request.requestedBy}
              onChange={(v) => updateRequest('requestedBy', v)}
              options={directory.people}
              required
            />

            <TextField
              label="Date of Request"
              type="date"
              value={request.requestDate}
              onChange={(v) => updateRequest('requestDate', v)}
              required
            />

            <ChoiceGroup
              label="Type of Engagement *"
              options={['Permanent', 'Temporary (Consultant)', 'OJT']}
              selected={request.engagement ? [request.engagement] : []}
              onChange={(v) =>
                updateRequest('engagement', v[0] ?? '')
              }
            />

            <ChoiceGroup
              label="Type of Sourcing *"
              options={['Internal Sourcing', 'External Sourcing', 'Either']}
              selected={request.sourcing ? [request.sourcing] : []}
              onChange={(v) =>
                updateRequest('sourcing', v[0] ?? '')
              }
            />

            <ChoiceGroup
              label="Type of Request"
              options={['New Requirement', 'Replacement']}
              selected={[request.requestType]}
              onChange={(v) =>
                updateRequest('requestType', v[0])
              }
            />

            {request.requestType === 'Replacement' && (
              <>
                <ChoiceGroup
                  label="Replacement Due To"
                  options={[
                    'Promotion',
                    'Attrition',
                    'Backfill',
                    'Transfer',
                  ]}
                  selected={request.replacementReasons}
                  onChange={(v) =>
                    updateRequest('replacementReasons', v)
                  }
                  multiple
                />

                <SearchField
                  label="Person to Replace"
                  value={request.personToReplace}
                  onChange={(v) =>
                    updateRequest('personToReplace', v)
                  }
                  options={directory.people}
                />
              </>
            )}

            <ChoiceGroup
              label="Location Assignment"
              options={[
                'Alabang',
                'Makati',
                'Cebu',
                'Japan',
                'China',
                'Others',
              ]}
              selected={request.locations}
              onChange={(v) => updateRequest('locations', v)}
              multiple
            />

            {request.locations.includes('Others') && (
              <MultiEntry
                label="Other Locations"
                values={request.otherLocations}
                setValues={(v) =>
                  updateRequest('otherLocations', v)
                }
                placeholder="Enter a location and press Add"
              />
            )}

            <label className="vf-field">
              <span>Business Unit<b className="vf-required"> *</b></span>
              <select
                value={request.businessUnitId}
                onChange={(e) => handleBusinessUnitChange(e.target.value)}
                disabled={loadingBusinessUnits || Boolean(businessUnitError)}
                required
              >
                <option value="">
                  {loadingBusinessUnits ? 'Loading business units...'
                    : businessUnitError ? 'Unable to load business units'
                    : businessUnits.length === 0 ? 'No active business units available'
                    : 'Select business unit'}
                </option>
                {businessUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.code} — {unit.name}
                  </option>
                ))}
              </select>
              {businessUnitError && <small role="alert">{businessUnitError}</small>}
            </label>
            {businessUnitError && (
              <button type="button" className="vf-add"
                onClick={() => setUnitRetry((n) => n + 1)}>
                Retry business units
              </button>
            )}

            <label className="vf-field">
              <span>Project Name<b className="vf-required"> *</b></span>
              <select
                value={request.projectId}
                onChange={(e) => handleProjectChange(e.target.value)}
                disabled={!request.businessUnitId || loadingProjects || Boolean(projectError)}
                required
              >
                <option value="">
                  {!request.businessUnitId ? 'Select a business unit first'
                    : loadingProjects ? 'Loading projects...'
                    : projectError ? 'Unable to load projects'
                    : projects.length === 0 ? 'No active projects available'
                    : 'Select project'}
                </option>
                {projects.filter((project) => project.businessUnitId === request.businessUnitId)
                  .map((project) => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
              </select>
              {projectError && <small role="alert">{projectError}</small>}
            </label>
            {projectError && (
              <button type="button" className="vf-add"
                onClick={() => setProjectRetry((n) => n + 1)}>
                Retry projects
              </button>
            )}

            <TextArea
              label="Project Description"
              value={request.projectDescription}
              onChange={(v) =>
                updateRequest('projectDescription', v)
              }
              placeholder="Briefly describe the project or business need."
            />
          </div>
        )}

        {/* STEP 2: RESOURCE REQUIREMENTS */}
        {step === 1 && (
          <div className="vf-grid">
            <SearchField
              label="Position Title / Services Required *"
              value={resource.title}
              onChange={(v) => updateResource('title', v)}
              options={directory.positions}
              required
            />

            <label className="vf-field">
              <span>Seniority Level</span>
              <select
                value={resource.seniority}
                onChange={(e) =>
                  updateResource('seniority', e.target.value)
                }
              >
                <option value="">Select level</option>
                {['Junior', 'Intermediate', 'Senior', 'Lead'].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>

            <PracticeSelector
              selected={resource.practices}
              onChange={(v) => updateResource('practices', v)}
            />

            {resource.practices.includes('Other') && (
              <MultiEntry
                label="Other Practices"
                values={resource.otherPractices}
                setValues={(v) =>
                  updateResource('otherPractices', v)
                }
                placeholder="Enter another practice"
              />
            )}

            <TextField
              label="Number of Resources Needed *"
              type="number"
              min="1"
              value={resource.headcount}
              onChange={(v) => updateResource('headcount', v)}
              required
            />

            <TextField
              label="Start Date *"
              type="date"
              value={resource.startDate}
              onChange={(v) => updateResource('startDate', v)}
              required
            />

            <TextField
              label="Duration"
              type="number"
              min="1"
              value={resource.duration}
              onChange={(v) => updateResource('duration', v)}
              placeholder="e.g. 2"
            />

            <label className="vf-field">
              <span>Duration Unit</span>
              <select
                value={resource.durationUnit}
                onChange={(e) =>
                  updateResource('durationUnit', e.target.value)
                }
              >
                {['Days', 'Weeks', 'Months', 'Years'].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* STEP 3: QUALIFICATIONS */}
        {step === 2 && (
          <div className="vf-stack">
            <p className="vf-section-description">
              Add each qualification separately and classify it as a
              skill, experience requirement, or other qualification.
              Required items are used as mandatory screening criteria.
              Preferred items are additional advantages.
            </p>

            <RequirementBuilder
              title="Required Qualifications"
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
        {step === 3 && (
          <div className="vf-stack">
            <div className="vf-repeat-block">
              <h4>Expected Salary / Billing Range</h4>

              <div className="vf-grid">
                <TextField
                  label="Minimum Amount"
                  type="number"
                  min="0"
                  value={salary.min}
                  onChange={(v) => updateSalary('min', v)}
                  placeholder="e.g. 25000"
                />

                <TextField
                  label="Maximum Amount"
                  type="number"
                  min="0"
                  value={salary.max}
                  onChange={(v) => updateSalary('max', v)}
                  placeholder="e.g. 35000"
                />

                <label className="vf-field">
                  <span>Currency</span>
                  <select
                    value={salary.currency}
                    onChange={(e) =>
                      updateSalary('currency', e.target.value)
                    }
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
                    onChange={(e) =>
                      updateSalary('period', e.target.value)
                    }
                  >
                    {['Day', 'Week', 'Month', 'Year'].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>

                <ChoiceGroup
                  label="Inclusive of Allowances?"
                  options={['Yes', 'No']}
                  selected={[salary.inclusiveAllowance]}
                  onChange={(v) =>
                    updateSalary('inclusiveAllowance', v[0] ?? 'Yes')
                  }
                />

                <TextArea
                  label="Compensation Notes"
                  value={salary.notes}
                  onChange={(v) => updateSalary('notes', v)}
                  placeholder="Additional compensation details"
                />
              </div>
            </div>

            <div className="vf-repeat-block">
              <div className="vf-repeat-heading">
                <div>
                  <h4>Designated Interviewer(s) from BU</h4>
                  <p>
                    Search the employee list or enter a name manually.
                    Multiple interviewers are supported.
                  </p>
                </div>

                <button
                  type="button"
                  className="vf-add"
                  onClick={() =>
                    addListItem(interviewers, setInterviewers)
                  }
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
                      removeListItem(
                        interviewers,
                        setInterviewers,
                        i,
                      )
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
        {step === 4 && (
          <div className="vf-stack">
            <div className="vf-grid">
              <ChoiceGroup
                label="Billing Classification"
                options={['Billable (RMM)', 'Non-Billable (DevGen)']}
                selected={classification.billing ? [classification.billing] : []}
                onChange={(v) => updateClassification('billing', v[0] ?? '')}
              />

              <ChoiceGroup
                label="Budget Classification"
                options={['Budgeted', 'Non-Budgeted']}
                selected={classification.budget ? [classification.budget] : []}
                onChange={(v) => updateClassification('budget', v[0] ?? '')}
              />

              <ChoiceGroup
                label="SRB Approved?"
                options={['Yes', 'No']}
                selected={classification.srb ? [classification.srb] : []}
                onChange={(v) => updateClassification('srb', v[0] ?? '')}
              />
            </div>

            <div className="vf-approval-notice vf-full">
              <div className="vf-approval-notice-icon">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <strong>Approval details are completed after submission</strong>
                <p>
                  The approver's name, position, approval date, and signature
                  or approval reference will be recorded in the post-submission
                  approval workflow by authorized personnel. These fields are
                  intentionally not editable in this request form.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: INTERNAL TRACKING */}
        {step === 5 && (
          <div className="vf-stack">
            <div className="vf-notice">
              RD Internal Tracking — intended for authorized RD
              personnel. Authentication and role-based field locking
              must be enforced through backend access control.
            </div>

            <div className="vf-grid">
              <SearchField
                label="Person-in-Charge (RD)"
                value={tracking.personInCharge}
                onChange={(v) =>
                  updateTracking('personInCharge', v)
                }
                options={directory.people}
              />

              <SearchField
                label="Received By"
                value={tracking.receivedBy}
                onChange={(v) => updateTracking('receivedBy', v)}
                options={directory.people}
              />

              <TextField
                label="Received Date"
                type="date"
                value={tracking.receivedDate}
                onChange={(v) =>
                  updateTracking('receivedDate', v)
                }
              />

              <SearchField
                label="Noted By"
                value={tracking.notedBy}
                onChange={(v) => updateTracking('notedBy', v)}
                options={directory.people}
              />

              <TextField
                label="Noted Date"
                type="date"
                value={tracking.notedDate}
                onChange={(v) => updateTracking('notedDate', v)}
              />

              <label className="vf-field">
                <span>Status (RD tracking)</span>
                <input
                  type="text"
                  value="Open"
                  disabled
                  readOnly
                />
                <small>
                  New vacancies are automatically assigned Open status.
                  Status changes are available when editing an existing
                  vacancy.
                </small>
              </label>

              <label className="vf-field">
                <span>Priority</span>
                <select
                  value={tracking.priority}
                  onChange={(e) =>
                    updateTracking('priority', e.target.value)
                  }
                >
                  {['High', 'Mid', 'Low'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <TextArea
                label="Remarks"
                value={tracking.remarks}
                onChange={(v) => updateTracking('remarks', v)}
                placeholder="Internal RD notes"
              />
            </div>
          </div>
        )}

        {notice && (
          <div className="vf-notice">
            <CheckCircle2 size={17} /> {notice}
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
                    setNotice('');
                    setStep((s) => s - 1);
                  }
            }
          >
            {step === 0 ? 'Cancel' : 'Previous'}
          </button>

          <button
            type="button"
            className="vf-save"
            onClick={saveDraft}
          >
            Save Draft
          </button>

          {step < sections.length - 1 ? (
            <button
              type="button"
              className="vf-primary"
              onClick={next}
            >
              Next Section <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="vf-primary"
              onClick={submit}
            >
              Submit for Review <Check size={16} />
            </button>
          )}
        </div>

        <p className="vf-disclaimer">
          Business units and projects are retrieved from the backend. Other form
          data remains in page state. Employee suggestions are sample values.
          RRF file selection is local only; requisition storage, authentication,
          role-based permissions, and approval routing are not connected.
        </p>
      </section>
    </div>
  );
}
