
BEGIN;

-- ========================================
-- Organization Table
-- ========================================

CREATE TABLE organization (
    organization_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    logo_filename VARCHAR(255) NOT NULL
);

-- ========================================
-- Project Table
-- ========================================

CREATE TABLE project (
    project_id SERIAL PRIMARY KEY,
    organization_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location VARCHAR(255),
    date DATE NOT NULL,
    CONSTRAINT fk_organization
        FOREIGN KEY (organization_id)
        REFERENCES organization(organization_id)
);

-- ========================================
-- Category Table
-- ========================================

CREATE TABLE category (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE
);

-- ========================================
-- Project Category Relationship
-- ========================================

CREATE TABLE project_category (
    project_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,

    PRIMARY KEY (project_id, category_id),

    FOREIGN KEY (project_id)
        REFERENCES project(project_id),

    FOREIGN KEY (category_id)
        REFERENCES category(category_id)
);

-- ========================================
-- Sample Organizations
-- ========================================

INSERT INTO organization
(organization_id, name, description, contact_email, logo_filename)
VALUES
(1, 'BrightFuture Builders',
 'A nonprofit focused on improving community infrastructure through sustainable construction projects.',
 'info@brightfuturebuilders.org', 'brightfuture-logo.png'),

(2, 'GreenHarvest Growers',
 'An urban farming collective promoting food sustainability and education in local neighborhoods.',
 'contact@greenharvest.org', 'greenharvest-logo.png'),

(3, 'UnityServe Volunteers',
 'A volunteer coordination group supporting local charities and service initiatives.',
 'hello@unityserve.org', 'unityserve-logo.png'),

(4, 'Hope Foundation',
 'A nonprofit organization dedicated to helping local communities through volunteer work and educational programs.',
 'contact@hopefoundation.example', 'placeholder-logo.png'),

(5, 'Community Care Foundation',
 'An organization dedicated to helping local communities through volunteer service.',
 'contact@example.org', 'placeholder-logo.png'),

(6, 'Global Hope Foundation Updated',
 'Supporting communities through volunteer projects.',
 'contact@example.org', 'placeholder-logo.png'),

(7, 'Grading',
 'desc',
 'email@example.com', 'placeholder-logo.png');

-- ========================================
-- Sample Service Projects
-- ========================================

INSERT INTO project
(project_id, organization_id, title, description, location, date)
VALUES
(1, 1, 'Community Center Renovation',
 'Renovate a local community center.',
 'Rexburg, Idaho', '2026-11-20'),

(2, 1, 'Affordable Housing Project',
 'Build affordable homes for families.',
 'Idaho Falls, Idaho', '2026-11-25'),

(3, 1, 'School Playground Repair',
 'Repair playground equipment at a school.',
 'Rexburg, Idaho', '2026-12-01'),

(4, 1, 'Neighborhood Cleanup',
 'Clean and improve public spaces.',
 'Sugar City, Idaho', '2026-12-05'),

(5, 1, 'Community Library Construction',
 'Build a small community library.',
 'Rigby, Idaho', '2026-12-10'),

(6, 2, 'Urban Garden Project',
 'Create a sustainable community garden.',
 'Rexburg, Idaho', '2026-11-22'),

(7, 2, 'Tree Planting Day',
 'Plant trees in local neighborhoods.',
 'Idaho Falls, Idaho', '2026-11-28'),

(8, 2, 'Sustainable Farming Workshop',
 'Teach sustainable farming techniques.',
 'Rigby, Idaho', '2026-12-03'),

(9, 2, 'Community Composting Program',
 'Promote composting and waste reduction.',
 'Sugar City, Idaho', '2026-12-08'),

(10, 2, 'School Vegetable Garden',
 'Create a vegetable garden for students.',
 'Rexburg, Idaho', '2026-12-15'),

(11, 3, 'Food Donation Drive',
 'Collect food for families in need.',
 'Rexburg, Idaho', '2026-11-21'),

(12, 3, 'Winter Clothing Collection',
 'Collect warm clothing for local families.',
 'Idaho Falls, Idaho', '2026-11-27'),

(13, 3, 'Senior Citizen Assistance',
 'Help elderly residents with daily tasks.',
 'Rigby, Idaho', '2026-12-02'),

(14, 3, 'Community Health Fair',
 'Organize a free community health event.',
 'Sugar City, Idaho', '2026-12-09'),

(15, 3, 'Holiday Gift Donation',
 'Collect holiday gifts for children.',
 'Rexburg, Idaho', '2026-12-18'),

(16, 6, 'Community Food Drive',
 'Collecting food donations to support families in need.',
 'Guayaquil, Ecuador', '2026-12-15'),

(17, 7, 'Grading',
 'desc',
 'online', '2027-02-06');

-- ========================================
-- Sample Categories
-- ========================================

INSERT INTO category (category_id, name)
VALUES
(1, 'Construction'),
(2, 'Environment'),
(3, 'Community Service'),
(4, 'Education'),
(5, 'Health'),
(6, 'Animal Care and Welfare'),
(7, 'Grading');

-- ========================================
-- Assign Categories to Projects
-- ========================================

INSERT INTO project_category (project_id, category_id)
VALUES
(1, 1),
(2, 1),
(3, 1),
(4, 3),
(5, 1),
(6, 2),
(7, 2),
(8, 4),
(9, 2),
(10, 4),
(11, 3),
(12, 3),
(13, 3),
(14, 5),
(15, 3),
(17, 6),
(17, 3),
(17, 1);

-- ========================================
-- Reset ID Sequences
-- ========================================

SELECT setval(
    pg_get_serial_sequence('organization', 'organization_id'),
    (SELECT MAX(organization_id) FROM organization)
);

SELECT setval(
    pg_get_serial_sequence('project', 'project_id'),
    (SELECT MAX(project_id) FROM project)
);

SELECT setval(
    pg_get_serial_sequence('category', 'category_id'),
    (SELECT MAX(category_id) FROM category)
);

-- ========================================
-- Roles Table
-- ========================================

CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    role_description TEXT
);

-- ========================================
-- Initial Roles
-- ========================================

INSERT INTO roles (role_name, role_description)
VALUES
('user', 'Standard user with basic access'),
('admin', 'Administrator with full system access');

-- ========================================
-- Users Table
-- ========================================

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER REFERENCES roles(role_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- Project Volunteer Relationship
-- ========================================

CREATE TABLE project_volunteer (
    user_id INTEGER NOT NULL,
    project_id INTEGER NOT NULL,

    PRIMARY KEY (user_id, project_id),

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (project_id)
        REFERENCES project(project_id)
        ON DELETE CASCADE
);

COMMIT;
