-- Keep historical role assignments for compatibility. Only former HR/admin
-- logins retain access. New signups have no role assignments.
UPDATE talentmatch.users u SET is_active=false
WHERE NOT EXISTS (SELECT 1 FROM talentmatch.user_roles ur
 JOIN talentmatch.roles r ON r.id=ur.role_id
 WHERE ur.user_id=u.id AND r.name IN ('HR','ADMIN'));

CREATE TABLE talentmatch.vacancies (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL, state text NOT NULL CHECK (state IN ('Draft','Open','Closed')),
 details jsonb NOT NULL, revision int NOT NULL DEFAULT 1,
 created_by uuid NOT NULL REFERENCES talentmatch.users,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX vacancy_tracking ON talentmatch.vacancies
 (lower(trim(details #>> '{request,trackingNo}'))) WHERE trim(details #>> '{request,trackingNo}') <> '';
CREATE TABLE talentmatch.applicants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL, email text NOT NULL, phone text NOT NULL,
 skills text NOT NULL, education text NOT NULL, experience text NOT NULL,
 revision int NOT NULL DEFAULT 1,
 created_by uuid NOT NULL REFERENCES talentmatch.users,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE talentmatch.applications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 applicant_id uuid NOT NULL REFERENCES talentmatch.applicants,
 vacancy_id uuid NOT NULL REFERENCES talentmatch.vacancies,
 evidence jsonb NOT NULL, stage text NOT NULL DEFAULT 'Pending review'
 CHECK (stage IN ('Pending review','Shortlisted','Interview','Offered','Hired','Declined','Withdrawn')),
 notes text NOT NULL DEFAULT '', revision int NOT NULL DEFAULT 1,
 created_by uuid NOT NULL REFERENCES talentmatch.users,
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (applicant_id,vacancy_id)
);
CREATE TABLE talentmatch.activity (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor uuid NOT NULL REFERENCES talentmatch.users,
 action text NOT NULL, target uuid NOT NULL,
 occurred_at timestamptz NOT NULL DEFAULT now()
);
