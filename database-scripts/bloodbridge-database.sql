CREATE DATABASE bloodbridge_db;
USE bloodbridge_db;

SELECT * FROM users;
SELECT * FROM donors;
SELECT * FROM hospitals;
SELECT * FROM donor_responses;

DESCRIBE donors;
DESCRIBE hospitals;
SHOW TABLES;

SELECT * FROM users
WHERE email = 'rudu@gmail.com';

DELETE FROM donors
WHERE user_id = 10;

DELETE FROM users
WHERE user_id = 10;

select * from users;

SELECT role, count(*) FROM users GROUP BY role;

SELECT * FROM hospitals WHERE hospital_name LIKE "T%";