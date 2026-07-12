CREATE DATABASE collaborative_dsa_portal;

USE collaborative_dsa_portal;

-- Users Table
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    college VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Problems Table
CREATE TABLE problems (
    problem_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    difficulty ENUM('Easy','Medium','Hard') NOT NULL,
    description TEXT,
    points INT DEFAULT 10
);


-- Submissions Table
CREATE TABLE submissions (
    submission_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    problem_id INT,
    status VARCHAR(50),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(user_id),
    FOREIGN KEY(problem_id) REFERENCES problems(problem_id)
);

-- Discussions Table
CREATE TABLE discussions (
    discussion_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    title VARCHAR(200),
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(user_id)
);

-- Leaderboard Table
CREATE TABLE leaderboard (
    rank_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    total_points INT DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(user_id)
);

INSERT INTO users(name,email,password,college)
VALUES
('Rupam','rupam@gmail.com','123456','XYZ College'),
('Aman','aman@gmail.com','123456','ABC College');

INSERT INTO problems(title,difficulty,description,points)
VALUES
('Two Sum','Easy','Find two numbers with target sum',10),
('Binary Search','Easy','Implement binary search',15),
('Merge Intervals','Medium','Merge overlapping intervals',20);