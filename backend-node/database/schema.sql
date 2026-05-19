	-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('consumer', 'lawyer') NOT NULL DEFAULT 'consumer',
  phone VARCHAR(20),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lawyers Table
CREATE TABLE IF NOT EXISTS lawyers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lawyer_id INT NOT NULL UNIQUE,
  specialization VARCHAR(100) NOT NULL,
  experience_years INT DEFAULT 0,
  bar_license VARCHAR(100) NOT NULL UNIQUE,
  hourly_rate DECIMAL(10, 2),
  total_cases INT DEFAULT 0,
  avg_rating DECIMAL(3, 2) DEFAULT 5.00,
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (lawyer_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_specialization (specialization)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chats Table
CREATE TABLE IF NOT EXISTS chats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  chat_id VARCHAR(50) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  title VARCHAR(255),
  summary_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  message_id VARCHAR(50) NOT NULL UNIQUE,
  chat_id INT NOT NULL,
  sender ENUM('user', 'ai', 'lawyer') NOT NULL,
  message_text LONGTEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
  INDEX idx_chat_id (chat_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Case Summaries Table
CREATE TABLE IF NOT EXISTS case_summaries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  case_id VARCHAR(50) NOT NULL UNIQUE,
  chat_id INT NOT NULL,
  client_details JSON,
  case_type VARCHAR(100),
  facts_of_case LONGTEXT,
  legal_issues JSON,
  actions_taken LONGTEXT,
  relief_sought LONGTEXT,
  urgency_level ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
  suggested_next_steps JSON,
  formatted_summary_text LONGTEXT,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
  INDEX idx_chat_id (chat_id),
  INDEX idx_case_type (case_type),
  INDEX idx_urgency_level (urgency_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lawyer Assignments Table
CREATE TABLE IF NOT EXISTS lawyer_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assignment_id VARCHAR(50) NOT NULL UNIQUE,
  case_id INT NOT NULL,
  lawyer_id INT NOT NULL,
  status ENUM('assigned', 'in_progress', 'closed') DEFAULT 'assigned',
  assigned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  closed_date TIMESTAMP NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (case_id) REFERENCES case_summaries(id) ON DELETE CASCADE,
  FOREIGN KEY (lawyer_id) REFERENCES lawyers(id) ON DELETE CASCADE,
  UNIQUE KEY unique_case_lawyer (case_id, lawyer_id),
  INDEX idx_lawyer_id (lawyer_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Activity Log Table
CREATE TABLE IF NOT EXISTS activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  case_id INT,
  action VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (case_id) REFERENCES case_summaries(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
