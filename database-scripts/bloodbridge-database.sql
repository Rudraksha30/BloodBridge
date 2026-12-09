CREATE DATABASE bloodbridge_db;
USE bloodbridge_db;

SELECT * FROM users;
SELECT * FROM donors;
SELECT * FROM hospitals;
SELECT * FROM donor_responses;

DESCRIBE donors;
DESCRIBE hospitals;
SHOW TABLES;

UPDATE blood_requests
SET required_by = DATE_ADD(NOW(), INTERVAL 2 HOUR)
WHERE request_id = 6;

SELECT
    d.donor_id,
    u.user_id,
    u.full_name,
    u.email,
    d.blood_group,
    d.availability_status,
    d.reliability_score,
    u.account_status
FROM donors d
INNER JOIN users u
    ON d.user_id = u.user_id
ORDER BY d.donor_id;

SELECT
    dr.response_id,
    br.request_id,
    u.full_name AS donor_name,
    u.email AS donor_email,
    u.user_id,
    d.donor_id,
    br.blood_group,
    dr.response_status,
    dr.created_at,
    dr.responded_at
FROM donor_responses dr
INNER JOIN donors d
    ON dr.donor_id = d.donor_id
INNER JOIN users u
    ON d.user_id = u.user_id
INNER JOIN blood_requests br
    ON dr.request_id = br.request_id
ORDER BY dr.response_id DESC;

SELECT
    certificate_id,
    donation_id,
    donor_id,
    certificate_number,
    file_path,
    issued_at
FROM certificates
ORDER BY certificate_id DESC;

SELECT certificate_id, certificate_number, file_path, issued_at
FROM certificates
ORDER BY certificate_id DESC;

SELECT * FROM badges ORDER BY donation_milestone;

SELECT
    db.donor_id,
    b.badge_name,
    b.donation_milestone,
    db.earned_at
FROM donor_badges db
JOIN badges b ON db.badge_id = b.badge_id
WHERE db.donor_id = 3
ORDER BY b.donation_milestone;