-- Vault-x database schema
-- Create the database, then run this file against it.

CREATE DATABASE IF NOT EXISTS vaultx
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vaultx;

CREATE TABLE IF NOT EXISTS rooms (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    room_code   VARCHAR(4)      NOT NULL,
    note        TEXT            NULL,
    file_name   VARCHAR(255)    NULL,
    ip_address  VARCHAR(45)     NULL,
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_room_code_created (room_code, created_at)
) ENGINE=InnoDB;

-- Optional: a scheduled event to purge rooms older than 15 minutes.
-- Requires the MySQL event scheduler to be enabled (SET GLOBAL event_scheduler = ON;).
DELIMITER //
CREATE EVENT IF NOT EXISTS purge_expired_rooms
ON SCHEDULE EVERY 5 MINUTE
DO
BEGIN
    DELETE FROM rooms WHERE created_at < (NOW() - INTERVAL 15 MINUTE);
END //
DELIMITER ;
