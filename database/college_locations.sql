CREATE DATABASE IF NOT EXISTS college_location_finder;
USE college_location_finder;

CREATE TABLE IF NOT EXISTS college_locations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    location_name VARCHAR(100) NOT NULL,
    building VARCHAR(100) NOT NULL,
    floor VARCHAR(50) NOT NULL,
    description VARCHAR(255)
);

INSERT INTO college_locations (location_name, building, floor, description) VALUES
('Central Library', 'Block A', 'First Floor', 'Books, journals and reading area.'),
('Computer Science Department', 'Block B', 'Second Floor', 'Computer Science department offices and classrooms.'),
('Principal Office', 'Administrative Block', 'Ground Floor', 'Office of the college principal.'),
('College Canteen', 'Block C', 'Ground Floor', 'Food and refreshments for students.'),
('Examination Office', 'Administrative Block', 'First Floor', 'Examination forms and student examination enquiries.'),
('Seminar Hall', 'Block A', 'Second Floor', 'Hall used for seminars, talks and college events.');
