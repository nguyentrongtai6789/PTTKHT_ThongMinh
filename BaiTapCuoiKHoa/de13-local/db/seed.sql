-- ===========================================
-- Seed Data - Dữ liệu mẫu
-- ===========================================

-- Seed Advisors (Cố vấn học tập)
INSERT INTO advisors (employee_code, full_name, email, department, password_hash) VALUES
('GV001', 'Nguyễn Văn An', 'nvan@ptit.edu.vn', 'Khoa Công nghệ Thông tin', crypt('password123', gen_salt('bf'))),
('GV002', 'Trần Thị Bình', 'ttbinh@ptit.edu.vn', 'Khoa Công nghệ Thông tin', crypt('password123', gen_salt('bf'))),
('GV003', 'Lê Minh Cường', 'lmcuong@ptit.edu.vn', 'Khoa Điện tử Viễn thông', crypt('password123', gen_salt('bf')));

-- Seed Students (Sinh viên mẫu)
INSERT INTO students (student_code, full_name, email, class_name, major, enrollment_year) VALUES
('B21DCCN001', 'Nguyễn Văn Minh', 'b21dccn001@ptit.edu.vn', 'D21CQCN01-B', 'Công nghệ thông tin', 2021),
('B21DCCN002', 'Trần Thị Hoa', 'b21dccn002@ptit.edu.vn', 'D21CQCN01-B', 'Công nghệ thông tin', 2021),
('B21DCCN003', 'Lê Văn Nam', 'b21dccn003@ptit.edu.vn', 'D21CQCN02-B', 'Công nghệ thông tin', 2021),
('B21DCCN004', 'Phạm Thị Mai', 'b21dccn004@ptit.edu.vn', 'D21CQCN02-B', 'Công nghệ thông tin', 2021),
('B21DCCN005', 'Hoàng Văn Đức', 'b21dccn005@ptit.edu.vn', 'D21CQCN03-B', 'Công nghệ thông tin', 2021),
('B22DCAT001', 'Vũ Thị Lan', 'b22dcat001@ptit.edu.vn', 'D22CQAT01-B', 'An toàn thông tin', 2022),
('B22DCAT002', 'Đặng Minh Tuấn', 'b22dcat002@ptit.edu.vn', 'D22CQAT01-B', 'An toàn thông tin', 2022),
('B22DCAT003', 'Bùi Thị Thu', 'b22dcat003@ptit.edu.vn', 'D22CQAT02-B', 'An toàn thông tin', 2022),
('B23DCDT001', 'Ngô Văn Hải', 'b23dcdt001@ptit.edu.vn', 'D23CQDT01-B', 'Điện tử viễn thông', 2023),
('B23DCDT002', 'Đinh Thị Hương', 'b23dcdt002@ptit.edu.vn', 'D23CQDT01-B', 'Điện tử viễn thông', 2023);

-- Assign advisors to students
INSERT INTO advisor_students (advisor_id, student_id)
SELECT a.id, s.id
FROM advisors a, students s
WHERE a.employee_code = 'GV001' AND s.student_code IN ('B21DCCN001', 'B21DCCN002', 'B21DCCN003');

INSERT INTO advisor_students (advisor_id, student_id)
SELECT a.id, s.id
FROM advisors a, students s
WHERE a.employee_code = 'GV002' AND s.student_code IN ('B21DCCN004', 'B21DCCN005', 'B22DCAT001', 'B22DCAT002');

INSERT INTO advisor_students (advisor_id, student_id)
SELECT a.id, s.id
FROM advisors a, students s
WHERE a.employee_code = 'GV003' AND s.student_code IN ('B22DCAT003', 'B23DCDT001', 'B23DCDT002');

-- Seed Academic Records
INSERT INTO academic_records (student_id, semester, hours_studied, attendance, previous_scores, sleep_hours, tutoring_sessions)
SELECT s.id, '2024-1', 25, 92.5, 7.8, 7, 2 FROM students s WHERE s.student_code = 'B21DCCN001'
UNION ALL
SELECT s.id, '2024-1', 12, 68.0, 5.2, 5, 0 FROM students s WHERE s.student_code = 'B21DCCN002'
UNION ALL
SELECT s.id, '2024-1', 20, 85.0, 7.0, 7, 1 FROM students s WHERE s.student_code = 'B21DCCN003'
UNION ALL
SELECT s.id, '2024-1', 8, 62.0, 4.5, 6, 0 FROM students s WHERE s.student_code = 'B21DCCN004'
UNION ALL
SELECT s.id, '2024-1', 30, 95.0, 8.5, 8, 3 FROM students s WHERE s.student_code = 'B21DCCN005'
UNION ALL
SELECT s.id, '2024-1', 18, 78.0, 6.8, 7, 1 FROM students s WHERE s.student_code = 'B22DCAT001'
UNION ALL
SELECT s.id, '2024-1', 15, 72.0, 5.8, 6, 0 FROM students s WHERE s.student_code = 'B22DCAT002'
UNION ALL
SELECT s.id, '2024-1', 22, 88.0, 7.5, 7, 2 FROM students s WHERE s.student_code = 'B22DCAT003'
UNION ALL
SELECT s.id, '2024-1', 10, 65.0, 5.0, 5, 0 FROM students s WHERE s.student_code = 'B23DCDT001'
UNION ALL
SELECT s.id, '2024-1', 28, 90.0, 8.0, 7, 2 FROM students s WHERE s.student_code = 'B23DCDT002';

-- Seed Predictions (simulated results)
INSERT INTO predictions (student_id, academic_record_id, model_name, at_risk, recommendations)
SELECT 
    ar.student_id,
    ar.id,
    'XGBoost',
    CASE 
        WHEN ar.hours_studied < 15 OR ar.attendance < 75 OR ar.previous_scores < 6.0 THEN TRUE
        ELSE FALSE
    END,
    CASE 
        WHEN ar.hours_studied < 15 THEN ARRAY['Tăng thời gian tự học lên ít nhất 15-20 giờ/tuần']
        WHEN ar.attendance < 75 THEN ARRAY['Cần đi học đầy đủ hơn - việc nghỉ học nhiều ảnh hưởng lớn đến kết quả']
        WHEN ar.previous_scores < 6.0 THEN ARRAY['Cần ôn lại kiến thức cơ bản và trao đổi với giảng viên']
        ELSE ARRAY['Duy trì phương pháp học tập hiện tại và theo dõi kết quả định kỳ']
    END
FROM academic_records ar;

-- Seed Intervention Logs
INSERT INTO intervention_logs (student_id, advisor_id, prediction_id, intervention_type, description, outcome)
SELECT 
    p.student_id,
    (SELECT id FROM advisors WHERE employee_code = 'GV001' LIMIT 1),
    p.id,
    'counseling',
    'Tư vấn học tập và lập kế hoạch cải thiện',
    'in_progress'
FROM predictions p
WHERE p.at_risk = TRUE
LIMIT 3;

-- Log the seeding
SELECT log_system_event('SEED_DATA', 'Database seeded with sample data for development/testing');

-- Summary
DO $$
BEGIN
    RAISE NOTICE '===========================================';
    RAISE NOTICE 'Seed data inserted successfully!';
    RAISE NOTICE '- Advisors: %', (SELECT COUNT(*) FROM advisors);
    RAISE NOTICE '- Students: %', (SELECT COUNT(*) FROM students);
    RAISE NOTICE '- Academic Records: %', (SELECT COUNT(*) FROM academic_records);
    RAISE NOTICE '- Predictions: %', (SELECT COUNT(*) FROM predictions);
    RAISE NOTICE '- At-risk students: %', (SELECT COUNT(*) FROM predictions WHERE at_risk = TRUE);
    RAISE NOTICE '===========================================';
END $$;
