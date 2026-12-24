-- ===========================================
-- Database Schema - Hệ thống Dự đoán Kết quả Học tập
-- PostgreSQL 16
-- ===========================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ===========================================
-- Table: students (Sinh viên)
-- ===========================================
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    class_name VARCHAR(50),
    major VARCHAR(100),
    enrollment_year INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- Table: academic_records (Hồ sơ học tập)
-- ===========================================
CREATE TABLE IF NOT EXISTS academic_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    semester VARCHAR(20) NOT NULL,
    hours_studied INTEGER NOT NULL CHECK (hours_studied >= 1 AND hours_studied <= 44),
    attendance DECIMAL(5,2) NOT NULL CHECK (attendance >= 0 AND attendance <= 100),
    previous_scores DECIMAL(4,2) CHECK (previous_scores >= 0 AND previous_scores <= 10),
    sleep_hours INTEGER CHECK (sleep_hours >= 4 AND sleep_hours <= 10),
    tutoring_sessions INTEGER DEFAULT 0 CHECK (tutoring_sessions >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, semester)
);

-- ===========================================
-- Table: predictions (Kết quả dự đoán)
-- ===========================================
CREATE TABLE IF NOT EXISTS predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    academic_record_id UUID REFERENCES academic_records(id) ON DELETE CASCADE,
    model_name VARCHAR(50) NOT NULL,
    at_risk BOOLEAN NOT NULL,
    confidence DECIMAL(5,4),
    recommendations TEXT[],
    predicted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- Table: model_metrics (Lịch sử huấn luyện model)
-- ===========================================
CREATE TABLE IF NOT EXISTS model_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_name VARCHAR(50) NOT NULL,
    version VARCHAR(20) NOT NULL,
    accuracy DECIMAL(5,4),
    precision_score DECIMAL(5,4),
    recall DECIMAL(5,4),
    f1_score DECIMAL(5,4),
    training_samples INTEGER,
    validation_samples INTEGER,
    test_samples INTEGER,
    is_best BOOLEAN DEFAULT FALSE,
    trained_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    trained_by VARCHAR(100),
    notes TEXT
);

-- ===========================================
-- Table: advisors (Cố vấn học tập)
-- ===========================================
CREATE TABLE IF NOT EXISTS advisors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    department VARCHAR(100),
    password_hash VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- Table: advisor_students (Phân công cố vấn)
-- ===========================================
CREATE TABLE IF NOT EXISTS advisor_students (
    advisor_id UUID REFERENCES advisors(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (advisor_id, student_id)
);

-- ===========================================
-- Table: intervention_logs (Lịch sử can thiệp)
-- ===========================================
CREATE TABLE IF NOT EXISTS intervention_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    advisor_id UUID REFERENCES advisors(id) ON DELETE SET NULL,
    prediction_id UUID REFERENCES predictions(id) ON DELETE SET NULL,
    intervention_type VARCHAR(50) NOT NULL,
    description TEXT,
    outcome VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- ===========================================
-- Table: system_logs (Nhật ký hệ thống)
-- ===========================================
CREATE TABLE IF NOT EXISTS system_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(50) NOT NULL,
    event_description TEXT,
    user_id UUID,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- Indexes
-- ===========================================
CREATE INDEX idx_students_code ON students(student_code);
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_academic_records_student ON academic_records(student_id);
CREATE INDEX idx_academic_records_semester ON academic_records(semester);
CREATE INDEX idx_predictions_student ON predictions(student_id);
CREATE INDEX idx_predictions_at_risk ON predictions(at_risk);
CREATE INDEX idx_predictions_date ON predictions(predicted_at);
CREATE INDEX idx_model_metrics_model ON model_metrics(model_name);
CREATE INDEX idx_model_metrics_best ON model_metrics(is_best) WHERE is_best = TRUE;
CREATE INDEX idx_intervention_logs_student ON intervention_logs(student_id);
CREATE INDEX idx_system_logs_type ON system_logs(event_type);
CREATE INDEX idx_system_logs_date ON system_logs(created_at);

-- ===========================================
-- Views
-- ===========================================

-- View: Tổng quan sinh viên có nguy cơ
CREATE OR REPLACE VIEW v_at_risk_students AS
SELECT 
    s.id,
    s.student_code,
    s.full_name,
    s.class_name,
    s.major,
    ar.semester,
    ar.hours_studied,
    ar.attendance,
    ar.previous_scores,
    p.model_name,
    p.at_risk,
    p.recommendations,
    p.predicted_at
FROM students s
JOIN academic_records ar ON s.id = ar.student_id
JOIN predictions p ON ar.id = p.academic_record_id
WHERE p.at_risk = TRUE
ORDER BY p.predicted_at DESC;

-- View: Thống kê theo model
CREATE OR REPLACE VIEW v_model_performance AS
SELECT 
    model_name,
    version,
    accuracy,
    precision_score,
    recall,
    f1_score,
    training_samples,
    is_best,
    trained_at
FROM model_metrics
ORDER BY trained_at DESC;

-- View: Dashboard tổng quan
CREATE OR REPLACE VIEW v_dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM students) as total_students,
    (SELECT COUNT(*) FROM predictions WHERE at_risk = TRUE) as at_risk_count,
    (SELECT COUNT(*) FROM predictions WHERE at_risk = FALSE) as low_risk_count,
    (SELECT COUNT(*) FROM advisors) as total_advisors,
    (SELECT COUNT(*) FROM intervention_logs WHERE outcome = 'success') as successful_interventions,
    (SELECT model_name FROM model_metrics WHERE is_best = TRUE ORDER BY trained_at DESC LIMIT 1) as current_best_model;

-- ===========================================
-- Functions
-- ===========================================

-- Function: Update timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for students table
CREATE TRIGGER trigger_students_updated_at
    BEFORE UPDATE ON students
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Function: Log system events
CREATE OR REPLACE FUNCTION log_system_event(
    p_event_type VARCHAR(50),
    p_description TEXT,
    p_user_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_log_id UUID;
BEGIN
    INSERT INTO system_logs (event_type, event_description, user_id)
    VALUES (p_event_type, p_description, p_user_id)
    RETURNING id INTO v_log_id;
    
    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- Initial Data
-- ===========================================

-- Insert initial model metrics (from actual training results)
INSERT INTO model_metrics (model_name, version, accuracy, precision_score, recall, f1_score, training_samples, validation_samples, test_samples, is_best, notes)
VALUES 
    ('Decision Tree', '1.0.0', 0.8077, 0.8600, 0.1483, 0.2529, 3964, 1321, 1322, FALSE, 'Rời rạc hóa đặc trưng'),
    ('XGBoost', '1.0.0', 0.8849, 0.7851, 0.6552, 0.7143, 3964, 1321, 1322, TRUE, 'Mô hình được chọn - F1 cao nhất'),
    ('K-Means + majority', '1.0.0', 0.7805, 0.0000, 0.0000, 0.0000, 3964, 1321, 1322, FALSE, 'Không phù hợp cho classification');

COMMENT ON TABLE students IS 'Thông tin sinh viên';
COMMENT ON TABLE academic_records IS 'Hồ sơ học tập theo học kỳ';
COMMENT ON TABLE predictions IS 'Kết quả dự đoán từ ML models';
COMMENT ON TABLE model_metrics IS 'Lịch sử metrics của các model';
COMMENT ON TABLE advisors IS 'Thông tin cố vấn học tập';
COMMENT ON TABLE intervention_logs IS 'Lịch sử can thiệp hỗ trợ sinh viên';
