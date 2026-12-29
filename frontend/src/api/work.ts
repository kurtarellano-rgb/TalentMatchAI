export type User = { id: string; fullName: string; email: string };
export type Vacancy = {
  id: string;
  revision: number;
  title: string;
  state: string;
  details: Record<string, any>;
};
export type Profile = {
  name: string;
  email: string;
  phone: string;
  skills: string;
  education: string;
  experience: string;
};
export type Applicant = Profile & { id: string; revision: number };
export type Application = {
  id: string;
  revision: number;
  applicant_id: string;
  vacancy_id: string;
  stage: string;
  notes: string;
  updated_at: string;
  evidence: {
    requirement: string;
    type: string;
    quote: string | null;
    explanation: string;
  }[];
};
export type Entry = {
  id: number;
  occurred_at: string;
  email: string;
  action: string;
  target: string;
};
export type Item = { id: string; name: string };
export type Workspace = {
  live: boolean;
  vacancies: Vacancy[];
  applicants: Applicant[];
  applications: Application[];
  people: Item[];
  activity: Entry[];
};
export async function api<T = void>(path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    const csrf = await api<{ headerName: string; token: string }>("/auth/csrf");
    headers[csrf.headerName] = csrf.token;
    if (!(body instanceof FormData))
      headers["Content-Type"] = "application/json";
  }
  const response = await fetch("/api" + path, {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: body instanceof FormData ? body : JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
  });
  const raw = await response.text();
  let data;
  try {
    data = raw ? JSON.parse(raw) : undefined;
  } catch {
    throw Error("Cannot reach the backend. Check port 8080.");
  }
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("/auth/"))
      window.dispatchEvent(new Event("signedout"));
    throw Error(
      Object.values(data?.fieldErrors || {}).join(" ") ||
        data?.message ||
        (response.status === 413
          ? "File too large"
          : "Request failed (" + response.status + "). Check the backend."),
    );
  }
  return data;
}
export function upload<T>(path: string, file: File) {
  if (file.size > 5242880) throw Error("Choose a file up to 5 MB.");
  const form = new FormData();
  form.append("file", file);
  return api<T>(path, form);
}
