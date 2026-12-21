import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, FileUp, Plus, Trash2 } from 'lucide-react';

type Props = { onCancel: () => void };
type Approval = { name: string; position: string; date: string; reference: string };

const sections = [
  'Request Information',
  'Resource Requirements',
  'Qualifications & Role',
  'Compensation & Interview',
  'Approvals & Classification',
  'Internal Tracking',
];

const checkboxGroups = {
  engagement: ['Permanent', 'Temporary (Consultant)', 'OJT'],
  sourcing: ['Internal Sourcing', 'External Sourcing', 'Either'],
  replacementReasons: ['Promotion', 'Attrition', 'Backfill', 'Transfer'],
  locations: ['Alabang', 'Makati', 'Cebu', 'Japan', 'China', 'Others'],
};

function TextField({ label, value, onChange, placeholder, type = 'text', required = false, min }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string;
  type?: string; required?: boolean; min?: string;
}) {
  return <label className="vf-field"><span>{label}{required && <b className="vf-required"> *</b>}</span><input type={type} value={value} min={min} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></label>;
}

function TextArea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <label className="vf-field vf-full"><span>{label}</span><textarea rows={4} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></label>;
}

function ChoiceGroup({ label, options, selected, onChange, multiple = false }: {
  label: string; options: string[]; selected: string[]; onChange: (value: string[]) => void; multiple?: boolean;
}) {
  const toggle = (option: string) => {
    if (multiple) onChange(selected.includes(option) ? selected.filter(x => x !== option) : [...selected, option]);
    else onChange([option]);
  };
  return <fieldset className="vf-choice-group"><legend>{label}</legend><div className="vf-choice-list">{options.map(option => <label className="vf-choice" key={option}><input type={multiple ? 'checkbox' : 'radio'} checked={selected.includes(option)} onChange={() => toggle(option)} /><span>{option}</span></label>)}</div></fieldset>;
}

export default function VacancyForm({ onCancel }: Props) {
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState('');
  const [request, setRequest] = useState({
    trackingNo: '', requestedBy: '', requestDate: '', engagement: [] as string[], sourcing: [] as string[],
    requestType: 'New Requirement', replacementReasons: [] as string[], personToReplace: '',
    locations: [] as string[], otherLocation: '', projectName: '', businessUnit: '', projectDescription: '',
  });
  const [resource, setResource] = useState({ title: '', seniority: '', roleCode: '', practice: '', headcount: '1', startDate: '', duration: '', durationUnit: 'Months' });
  const [mandatory, setMandatory] = useState<string[]>(['']);
  const [preferred, setPreferred] = useState<string[]>(['']);
  const [roleDescription, setRoleDescription] = useState('');
  const [salary, setSalary] = useState('');
  const [interviewers, setInterviewers] = useState<string[]>(['']);
  const [classification, setClassification] = useState({ billing: '', budget: '', srb: '', approvedBy: '', approverPosition: '' });
  const [approvals, setApprovals] = useState<Approval[]>([{ name: '', position: '', date: '', reference: '' }]);
  const [tracking, setTracking] = useState({ personInCharge: '', receivedBy: '', receivedDate: '', notedBy: '', notedDate: '', remarks: '', status: 'Open', priority: 'Mid' });
  const [rrfFile, setRrfFile] = useState<File | null>(null);

  const updateRequest = (key: string, value: string | string[]) => setRequest(prev => ({ ...prev, [key]: value } as typeof prev));
  const updateResource = (key: string, value: string) => setResource(prev => ({ ...prev, [key]: value }));
  const updateClassification = (key: string, value: string) => setClassification(prev => ({ ...prev, [key]: value }));
  const updateTracking = (key: string, value: string) => setTracking(prev => ({ ...prev, [key]: value }));
  const updateList = (list: string[], setter: (value: string[]) => void, index: number, value: string) => setter(list.map((item, i) => i === index ? value : item));
  const addListItem = (list: string[], setter: (value: string[]) => void) => setter([...list, '']);
  const removeListItem = (list: string[], setter: (value: string[]) => void, index: number) => setter(list.length > 1 ? list.filter((_, i) => i !== index) : ['']);

  const validateStep = () => {
    if (step === 0 && (!request.requestedBy.trim() || !request.requestDate || !request.engagement.length || !request.sourcing.length || !request.projectName.trim() || !request.businessUnit.trim())) return 'Complete the required request information before continuing.';
    if (step === 1 && (!resource.title.trim() || Number(resource.headcount) < 1 || !resource.startDate)) return 'Enter the position title, a valid headcount, and the start date.';
    return '';
  };

  const next = () => { const error = validateStep(); if (error) { setNotice(error); return; } setNotice(''); setStep(s => Math.min(s + 1, sections.length - 1)); };
  const saveDraft = () => setNotice('Draft captured in this browser prototype. It has not been saved to a server.');
  const submit = () => { const error = validateStep(); if (error) { setNotice(error); setStep(step < 2 ? step : 0); return; } setNotice('Submission preview completed. Backend storage and approval routing are not connected yet.'); };

  return <div className="vf-page">
    <div className="vf-topline"><button className="vf-back" onClick={onCancel}><ArrowLeft size={16} /> Back to Job Vacancies</button><span className="vf-draft-tag">Vacancy request form</span></div>
    <section className="vf-card">
      <div className="vf-intro"><div><span className="vf-eyebrow">RESOURCE REQUISITION</span><h2>Create Job Vacancy</h2><p>Provide the hiring request details. Fields marked with * are required to proceed.</p></div><label className="vf-upload"><FileUp size={17} /> Attach RRF<input type="file" accept=".pdf,.doc,.docx,.xlsx" onChange={e => setRrfFile(e.target.files?.[0] ?? null)} /></label></div>
      {rrfFile && <div className="vf-file"><CheckCircle2 size={16} /> {rrfFile.name}</div>}
      <div className="vf-progress"><div className="vf-progress-track"><span style={{ width: `${((step + 1) / sections.length) * 100}%` }} /></div><div className="vf-steps">{sections.map((name, i) => <button key={name} className={`vf-step ${i === step ? 'current' : ''} ${i < step ? 'done' : ''}`} onClick={() => { if (i <= step) setStep(i); }}><span>{i < step ? <Check size={14} /> : i + 1}</span><small>{name}</small></button>)}</div></div>
      <div className="vf-section-heading"><div><span>SECTION {String(step + 1).padStart(2, '0')} OF 06</span><h3>{sections[step]}</h3></div><span className="vf-step-count">{step + 1} / 6</span></div>

      {step === 0 && <div className="vf-grid">
        <TextField label="Tracking No. (RD use)" value={request.trackingNo} onChange={v => updateRequest('trackingNo', v)} placeholder="Assigned by RD" />
        <TextField label="Requested By" value={request.requestedBy} onChange={v => updateRequest('requestedBy', v)} required />
        <TextField label="Date of Request" type="date" value={request.requestDate} onChange={v => updateRequest('requestDate', v)} required />
        <ChoiceGroup label="Type of Engagement *" options={checkboxGroups.engagement} selected={request.engagement} onChange={v => updateRequest('engagement', v)} multiple />
        <ChoiceGroup label="Type of Sourcing *" options={checkboxGroups.sourcing} selected={request.sourcing} onChange={v => updateRequest('sourcing', v)} multiple />
        <ChoiceGroup label="Type of Request" options={['New Requirement', 'Replacement']} selected={[request.requestType]} onChange={v => updateRequest('requestType', v[0])} />
        {request.requestType === 'Replacement' && <><ChoiceGroup label="Replacement Due To" options={checkboxGroups.replacementReasons} selected={request.replacementReasons} onChange={v => updateRequest('replacementReasons', v)} multiple /><TextField label="Person to Replace" value={request.personToReplace} onChange={v => updateRequest('personToReplace', v)} /></>}
        <ChoiceGroup label="Location Assignment" options={checkboxGroups.locations} selected={request.locations} onChange={v => updateRequest('locations', v)} multiple />
        {request.locations.includes('Others') && <TextField label="Other Location" value={request.otherLocation} onChange={v => updateRequest('otherLocation', v)} />}
        <TextField label="Project Name *" value={request.projectName} onChange={v => updateRequest('projectName', v)} required />
        <TextField label="Business Unit *" value={request.businessUnit} onChange={v => updateRequest('businessUnit', v)} required />
        <TextArea label="Project Description" value={request.projectDescription} onChange={v => updateRequest('projectDescription', v)} placeholder="Briefly describe the project or business need." />
      </div>}

      {step === 1 && <div className="vf-grid">
        <TextField label="Position Title / Services Required *" value={resource.title} onChange={v => updateResource('title', v)} placeholder="e.g. JavaScript Developer / Programmer" required />
        <label className="vf-field"><span>Seniority Level</span><select value={resource.seniority} onChange={e => updateResource('seniority', e.target.value)}><option value="">Select level</option>{['Junior', 'Intermediate', 'Senior', 'Lead'].map(x => <option key={x}>{x}</option>)}</select></label>
        <TextField label="Role Code (optional)" value={resource.roleCode} onChange={v => updateResource('roleCode', v)} placeholder="e.g. AP" />
        <TextField label="Practice" value={resource.practice} onChange={v => updateResource('practice', v)} placeholder="e.g. JavaScript" />
        <TextField label="Number of Resources Needed *" type="number" min="1" value={resource.headcount} onChange={v => updateResource('headcount', v)} required />
        <TextField label="Start Date *" type="date" value={resource.startDate} onChange={v => updateResource('startDate', v)} required />
        <TextField label="Duration" type="number" min="1" value={resource.duration} onChange={v => updateResource('duration', v)} placeholder="e.g. 2" />
        <label className="vf-field"><span>Duration Unit</span><select value={resource.durationUnit} onChange={e => updateResource('durationUnit', e.target.value)}><option>Months</option><option>Years</option></select></label>
      </div>}

      {step === 2 && <div className="vf-stack">
        <div className="vf-repeat-block"><div className="vf-repeat-heading"><div><h4>Required Skills / Experience</h4><p>Mandatory criteria used for initial screening.</p></div><button className="vf-add" onClick={() => addListItem(mandatory, setMandatory)}><Plus size={15} /> Add requirement</button></div>{mandatory.map((v, i) => <div className="vf-repeat-row" key={i}><input value={v} onChange={e => updateList(mandatory, setMandatory, i, e.target.value)} placeholder="e.g. JavaScript (Must), HTML, CSS" /><button className="vf-icon-action" onClick={() => removeListItem(mandatory, setMandatory, i)} aria-label="Remove requirement"><Trash2 size={16} /></button></div>)}</div>
        <div className="vf-repeat-block"><div className="vf-repeat-heading"><div><h4>Preferred Skills / Experience</h4><p>Additional qualifications that are advantageous.</p></div><button className="vf-add" onClick={() => addListItem(preferred, setPreferred)}><Plus size={15} /> Add preference</button></div>{preferred.map((v, i) => <div className="vf-repeat-row" key={i}><input value={v} onChange={e => updateList(preferred, setPreferred, i, e.target.value)} placeholder="e.g. 2–3 years of developer experience" /><button className="vf-icon-action" onClick={() => removeListItem(preferred, setPreferred, i)} aria-label="Remove preference"><Trash2 size={16} /></button></div>)}</div>
        <TextArea label="Role / Job Description" value={roleDescription} onChange={setRoleDescription} placeholder="Describe the responsibilities, scope, and expected deliverables." />
      </div>}

      {step === 3 && <div className="vf-stack"><TextField label="Expected Salary / Billing Range" value={salary} onChange={setSalary} placeholder="e.g. PHP 45,000–60,000/month, inclusive of allowances" /><div className="vf-repeat-block"><div className="vf-repeat-heading"><div><h4>Designated Interviewer(s) from BU</h4><p>Add the people expected to participate in interviews.</p></div><button className="vf-add" onClick={() => addListItem(interviewers, setInterviewers)}><Plus size={15} /> Add interviewer</button></div>{interviewers.map((v, i) => <div className="vf-repeat-row" key={i}><input value={v} onChange={e => updateList(interviewers, setInterviewers, i, e.target.value)} placeholder="Interviewer name" /><button className="vf-icon-action" onClick={() => removeListItem(interviewers, setInterviewers, i)} aria-label="Remove interviewer"><Trash2 size={16} /></button></div>)}</div></div>}

      {step === 4 && <div className="vf-stack"><div className="vf-grid"><ChoiceGroup label="Billing Classification" options={['Billable (RMM)', 'Non-Billable (DevGen)']} selected={classification.billing ? [classification.billing] : []} onChange={v => updateClassification('billing', v[0])} /><ChoiceGroup label="Budget Classification" options={['Budgeted', 'Non-Budgeted']} selected={classification.budget ? [classification.budget] : []} onChange={v => updateClassification('budget', v[0])} /><ChoiceGroup label="SRB Approved?" options={['Yes', 'No']} selected={classification.srb ? [classification.srb] : []} onChange={v => updateClassification('srb', v[0])} /><TextField label="Approved By" value={classification.approvedBy} onChange={v => updateClassification('approvedBy', v)} /><TextField label="Approver Position" value={classification.approverPosition} onChange={v => updateClassification('approverPosition', v)} /></div><div className="vf-repeat-block"><div className="vf-repeat-heading"><div><h4>Approval Records</h4><p>Record approver details and the approval reference. Entering a name alone does not verify approval.</p></div><button className="vf-add" onClick={() => setApprovals([...approvals, { name: '', position: '', date: '', reference: '' }])}><Plus size={15} /> Add approver</button></div>{approvals.map((a, i) => <div className="vf-approval-row" key={i}><input aria-label="Approver name" placeholder="Name" value={a.name} onChange={e => setApprovals(approvals.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} /><input aria-label="Approver position" placeholder="Position" value={a.position} onChange={e => setApprovals(approvals.map((x, j) => j === i ? { ...x, position: e.target.value } : x))} /><input aria-label="Approval date" type="date" value={a.date} onChange={e => setApprovals(approvals.map((x, j) => j === i ? { ...x, date: e.target.value } : x))} /><input aria-label="Signature or approval reference" placeholder="Signature / reference" value={a.reference} onChange={e => setApprovals(approvals.map((x, j) => j === i ? { ...x, reference: e.target.value } : x))} /><button className="vf-icon-action" onClick={() => setApprovals(approvals.length > 1 ? approvals.filter((_, j) => j !== i) : [{ name: '', position: '', date: '', reference: '' }])} aria-label="Remove approver"><Trash2 size={16} /></button></div>)}</div></div>}

      {step === 5 && <div className="vf-grid"><TextField label="Person-in-charge (RD)" value={tracking.personInCharge} onChange={v => updateTracking('personInCharge', v)} /><TextField label="Received By" value={tracking.receivedBy} onChange={v => updateTracking('receivedBy', v)} /><TextField label="Received Date" type="date" value={tracking.receivedDate} onChange={v => updateTracking('receivedDate', v)} /><TextField label="Noted By" value={tracking.notedBy} onChange={v => updateTracking('notedBy', v)} /><TextField label="Noted Date" type="date" value={tracking.notedDate} onChange={v => updateTracking('notedDate', v)} /><label className="vf-field"><span>Status (RD tracking)</span><select value={tracking.status} onChange={e => updateTracking('status', e.target.value)}>{['Open', 'Fulfilled', 'Cancelled'].map(x => <option key={x}>{x}</option>)}</select></label><label className="vf-field"><span>Priority</span><select value={tracking.priority} onChange={e => updateTracking('priority', e.target.value)}>{['High', 'Mid', 'Low'].map(x => <option key={x}>{x}</option>)}</select></label><TextArea label="Remarks" value={tracking.remarks} onChange={v => updateTracking('remarks', v)} placeholder="Internal RD notes" /></div>}

      {notice && <div className="vf-notice"><CheckCircle2 size={17} /> {notice}</div>}
      <div className="vf-footer"><button className="vf-secondary" onClick={step === 0 ? onCancel : () => { setNotice(''); setStep(s => s - 1); }}>{step === 0 ? 'Cancel' : 'Previous'}</button><button className="vf-save" onClick={saveDraft}>Save Draft</button>{step < sections.length - 1 ? <button className="vf-primary" onClick={next}>Next Section <ArrowRight size={16} /></button> : <button className="vf-primary" onClick={submit}>Submit for Review <Check size={16} /></button>}</div>
      <p className="vf-disclaimer">Prototype only — form data is held in the current page state and is not saved to backend storage or an approval workflow.</p>
    </section>
  </div>;
}
