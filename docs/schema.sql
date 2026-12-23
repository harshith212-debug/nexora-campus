-- EduSphere PostgreSQL Schema

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    university VARCHAR(255),
    branch VARCHAR(255),
    semester VARCHAR(100),
    daily_goal_minutes INT DEFAULT 180,
    theme VARCHAR(20) DEFAULT 'dark',
    ai_enabled BOOLEAN DEFAULT FALSE,
    min_attendance_pct DOUBLE PRECISION DEFAULT 75.0,
    grading_scale_json TEXT,
    dashboard_widgets_json TEXT,
    reset_token VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(150),
    semester VARCHAR(100),
    unit VARCHAR(100),
    content TEXT,
    tags VARCHAR(255),
    bookmarked BOOLEAN DEFAULT FALSE,
    ai_generated BOOLEAN DEFAULT FALSE,
    highlights_json TEXT,
    attachments_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date DATE,
    priority VARCHAR(20),
    category VARCHAR(50),
    status VARCHAR(30),
    recurring VARCHAR(20),
    labels VARCHAR(255),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_events (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    event_type VARCHAR(30),
    subject VARCHAR(150),
    event_date DATE,
    start_time VARCHAR(20),
    end_time VARCHAR(20),
    location VARCHAR(255),
    notes TEXT
);

CREATE TABLE IF NOT EXISTS mind_maps (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(150),
    nodes_json TEXT,
    edges_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS study_plans (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(150),
    exam_date DATE,
    daily_hours DOUBLE PRECISION,
    topics_json TEXT,
    schedule_json TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subject_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    semester VARCHAR(100),
    credits INT DEFAULT 4,
    attended_classes INT DEFAULT 0,
    total_classes INT DEFAULT 0,
    internal_marks DOUBLE PRECISION DEFAULT 0,
    max_internal_marks DOUBLE PRECISION DEFAULT 40,
    exam_marks DOUBLE PRECISION DEFAULT 0,
    max_exam_marks DOUBLE PRECISION DEFAULT 60,
    timetable_slot VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS code_projects (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    language VARCHAR(30) NOT NULL,
    files_json TEXT,
    stdin TEXT,
    last_output TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flashcard_decks (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(150),
    cards_json TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quizzes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(150),
    questions_json TEXT,
    best_score INT DEFAULT 0,
    attempts INT DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_workspaces (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    project_type VARCHAR(50),
    repo_url VARCHAR(500),
    milestones_json TEXT,
    tasks_json TEXT,
    notes TEXT,
    files_json TEXT,
    members_json TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resources (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50),
    university VARCHAR(150),
    branch VARCHAR(100),
    semester VARCHAR(100),
    subject VARCHAR(150),
    unit VARCHAR(100),
    url VARCHAR(1000) NOT NULL,
    description TEXT,
    bookmarked BOOLEAN DEFAULT FALSE,
    official BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS focus_sessions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject VARCHAR(150),
    duration_minutes INT DEFAULT 25,
    session_type VARCHAR(30),
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    doc_type VARCHAR(50),
    subject VARCHAR(150),
    experiment_no VARCHAR(50),
    experiment_date VARCHAR(50),
    content_json TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS career_items (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    item_type VARCHAR(50),
    organization VARCHAR(150),
    status VARCHAR(50),
    deadline VARCHAR(50),
    official_url VARCHAR(1000),
    details TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
