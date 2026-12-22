-- ============================================
-- TalentMatchAI
-- Migration V1: Organization Module
-- ============================================

-- Business Units Table

CREATE TABLE talentmatch.business_units (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    code VARCHAR(50) NOT NULL,

    name VARCHAR(150) NOT NULL,

    description TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_business_units_code
        UNIQUE (code),

    CONSTRAINT chk_business_units_code
        CHECK (LENGTH(TRIM(code)) > 0),

    CONSTRAINT chk_business_units_name
        CHECK (LENGTH(TRIM(name)) > 0)
);


-- Projects Table

CREATE TABLE talentmatch.projects (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    business_unit_id UUID NOT NULL,

    name VARCHAR(255) NOT NULL,

    description TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_projects_business_unit
        FOREIGN KEY (business_unit_id)
        REFERENCES talentmatch.business_units(id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_projects_business_unit_name
        UNIQUE (business_unit_id, name),

    CONSTRAINT chk_projects_name
        CHECK (LENGTH(TRIM(name)) > 0)
);