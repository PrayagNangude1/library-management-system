-- PostgreSQL Database Schema for Library Management System
-- You can run this file directly in pgAdmin.

-- Drop tables if they exist to prevent errors on recreation
DROP TABLE IF EXISTS borrow_records CASCADE;
DROP TABLE IF EXISTS books CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'GUEST', -- 'GUEST', 'MEMBER', 'ADMIN'
    membership_expiry TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Books Table (Includes stock details)
CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE', -- 'AVAILABLE', 'BORROWED'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for performance and faster searches
CREATE INDEX idx_books_category ON books(category);
CREATE INDEX idx_books_status ON books(status);
CREATE INDEX idx_books_title ON books(title);

-- 3. Borrow Records Table (Transaction history)
CREATE TABLE borrow_records (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id INT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    borrowed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP NOT NULL,
    returned_at TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' -- 'ACTIVE', 'RETURNED'
);

-- Index to quickly find history for reporting and user specific views
CREATE INDEX idx_borrow_records_user ON borrow_records(user_id);
CREATE INDEX idx_borrow_records_status ON borrow_records(status);

-- ==============================================
-- DUMMY DATA INSERTION
-- ==============================================

-- Passwords in standard Spring Boot applications are bcrypt hashed. 
-- For demonstration, let's assume we use plaintext here initially, 
-- BUT in backend we should Hash it. For these initial ones: "password123"

-- Insert Users (1 Admin, 1 Member, 1 Guest whose membership isn't active yet)
-- Passwords below are Bcrypt hash for "password123" ($2a$10$D2OqpxT.wAIFmC13.x434OHiEHK7D5cTjRhyT4Z1cK.Iq09aM/UQK)
INSERT INTO users (name, email, password_hash, role, membership_expiry) VALUES 
('Admin User', 'admin@library.com', '$2a$10$D2OqpxT.wAIFmC13.x434OHiEHK7D5cTjRhyT4Z1cK.Iq09aM/UQK', 'ADMIN', '2030-12-31 23:59:59'),
('John Doe', 'john@member.com', '$2a$10$D2OqpxT.wAIFmC13.x434OHiEHK7D5cTjRhyT4Z1cK.Iq09aM/UQK', 'MEMBER', '2026-12-31 23:59:59'),
('Alice Guest', 'alice@guest.com', '$2a$10$D2OqpxT.wAIFmC13.x434OHiEHK7D5cTjRhyT4Z1cK.Iq09aM/UQK', 'GUEST', NULL);

-- Insert Books (Stock)
INSERT INTO books (title, author, category, status) VALUES 
('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 'AVAILABLE'),
('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 'AVAILABLE'),
('Clean Code', 'Robert C. Martin', 'Technology', 'AVAILABLE'),
('1984', 'George Orwell', 'Sci-Fi', 'BORROWED'),
('Design Patterns', 'Erich Gamma', 'Technology', 'BORROWED'),
('A Brief History of Time', 'Stephen Hawking', 'Science', 'AVAILABLE');

-- Insert Borrow Records (Simulating historical activity)
-- '1984' and 'Design Patterns' are currently borrowed by John Doe.
-- John also read 'The Great Gatsby' in the past and returned it.
INSERT INTO borrow_records (user_id, book_id, borrowed_at, due_date, returned_at, status) VALUES 
(2, 4, CURRENT_TIMESTAMP - INTERVAL '5 days', CURRENT_TIMESTAMP + INTERVAL '9 days', NULL, 'ACTIVE'), -- 1984 borrowed
(2, 5, CURRENT_TIMESTAMP - INTERVAL '2 days', CURRENT_TIMESTAMP + INTERVAL '12 days', NULL, 'ACTIVE'), -- Design Patterns borrowed
(2, 1, CURRENT_TIMESTAMP - INTERVAL '30 days', CURRENT_TIMESTAMP - INTERVAL '16 days', CURRENT_TIMESTAMP - INTERVAL '20 days', 'RETURNED'); -- Returned a book
