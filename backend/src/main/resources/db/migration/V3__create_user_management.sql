-- ============================================
-- USER MANAGEMENT AND AUTHENTICATION MODULE
-- ============================================

-- 1. USERS TABLE

CREATE TABLE talentmatch.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,

    position VARCHAR(150),
    business_unit_id UUID,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_users_business_unit
        FOREIGN KEY (business_unit_id)
        REFERENCES talentmatch.business_units(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_users_first_name
        CHECK (LENGTH(TRIM(first_name)) > 0),

    CONSTRAINT chk_users_last_name
        CHECK (LENGTH(TRIM(last_name)) > 0),

    CONSTRAINT chk_users_email
        CHECK (LENGTH(TRIM(email)) > 0),

    CONSTRAINT chk_users_password_hash
        CHECK (LENGTH(TRIM(password_hash)) > 0)
);


-- 2. ROLES TABLE

CREATE TABLE talentmatch.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(50) NOT NULL,
    description TEXT,

    CONSTRAINT uq_roles_name UNIQUE (name),

    CONSTRAINT chk_roles_name
        CHECK (LENGTH(TRIM(name)) > 0)
);


-- 3. USER_ROLES TABLE

CREATE TABLE talentmatch.user_roles (
    user_id UUID NOT NULL,
    role_id UUID NOT NULL,

    CONSTRAINT pk_user_roles
        PRIMARY KEY (user_id, role_id),

    CONSTRAINT fk_user_roles_user
        FOREIGN KEY (user_id)
        REFERENCES talentmatch.users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_user_roles_role
        FOREIGN KEY (role_id)
        REFERENCES talentmatch.roles(id)
        ON DELETE RESTRICT
);


-- 4. DATABASE INDEXES

CREATE UNIQUE INDEX uq_users_email_ignore_case
    ON talentmatch.users (LOWER(TRIM(email)));

CREATE INDEX idx_users_business_unit_id
    ON talentmatch.users (business_unit_id);

CREATE INDEX idx_user_roles_role_id
    ON talentmatch.user_roles (role_id);


-- 5. DEFAULT SYSTEM ROLES

INSERT INTO talentmatch.roles
    (name, description)
VALUES
    (
        'ADMIN',
        'Manages system users, roles, and organization records'
    ),
    (
        'HR',
        'Manages recruitment and resource requisitions'
    ),
    (
        'REQUESTER',
        'Creates and submits resource requisitions'
    ),
    (
        'APPROVER',
        'Reviews and approves resource requisitions'
    ),
    (
        'INTERVIEWER',
        'Conducts assigned applicant interviews'
    );