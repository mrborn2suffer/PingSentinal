-- MySQL 8+ (InnoDB). DATETIME(6) stores instants in UTC by convention; JDBC uses serverTimezone=UTC.

CREATE TABLE app_user (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(320) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE monitor (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  name VARCHAR(255) NOT NULL,
  url VARCHAR(2048) NOT NULL,
  check_interval_minutes INT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'UP',
  last_checked_at DATETIME(6) NULL,
  next_check_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  last_http_status INT NULL,
  last_latency_ms INT NULL,
  last_status_change_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_monitor_user FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_monitor_user_id ON monitor (user_id);
CREATE INDEX idx_monitor_next_check_at ON monitor (next_check_at);

CREATE TABLE ping_log (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  monitor_id BIGINT NOT NULL,
  checked_at DATETIME(6) NOT NULL,
  response_time_ms INT NULL,
  http_status_code INT NULL,
  ok TINYINT(1) NOT NULL,
  CONSTRAINT fk_ping_log_monitor FOREIGN KEY (monitor_id) REFERENCES monitor (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_ping_log_monitor_checked_at ON ping_log (monitor_id, checked_at DESC);

-- Seed user for MVP (email: demo@pingsentinel.dev, password: demo)
INSERT INTO app_user (email, password_hash)
VALUES ('demo@pingsentinel.dev', '$2a$10$8R3jWnI6G1tWzHqkH8lq/OSrV2o6O7gQ1kQW3yR8wO1mZ0V1uYpYO');
