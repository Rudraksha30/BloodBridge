CREATE DATABASE bloodbridge_db;

USE bloodbridge_db;

SELECT * FROM users;
SELECT * FROM donors;
SELECT * FROM hospitals;

SELECT * FROM users
WHERE email = 'rahul.test@example.com';

SELECT * FROM hospitals
WHERE user_id = 3;