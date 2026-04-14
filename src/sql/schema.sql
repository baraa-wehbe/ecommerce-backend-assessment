
-- SQL schema (E-Commerce-DB)


CREATE DATABASE IF NOT EXISTS `E-Commerce-DB`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `E-Commerce-DB`;


 -- Table: user

CREATE TABLE IF NOT EXISTS `user` (
  user_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  firstname VARCHAR(100) NOT NULL,
  lastname VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL,
  password VARCHAR(255) NOT NULL,
  date_added TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uk_user_username (username),
  KEY idx_user_date_added (date_added)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: product

CREATE TABLE IF NOT EXISTS product (
  product_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT NULL,
  sku VARCHAR(100) NOT NULL,
  cost DECIMAL(10, 2) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  date_added TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  date_modified TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (product_id),
  UNIQUE KEY uk_product_sku (sku),
  KEY idx_product_name (name),
  KEY idx_product_sku (sku),
  KEY idx_product_cost (cost),
  KEY idx_product_price (price),
  KEY idx_product_quantity (quantity),
  KEY idx_product_date_added (date_added),
  KEY idx_product_date_modified (date_modified),
  CONSTRAINT chk_product_cost_non_negative CHECK (cost >= 0),
  CONSTRAINT chk_product_price_non_negative CHECK (price >= 0),
  CONSTRAINT chk_product_quantity_non_negative CHECK (quantity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: inventory_changes

CREATE TABLE IF NOT EXISTS inventory_changes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id INT UNSIGNED NOT NULL,
  quantity_change INT NOT NULL,
  source ENUM('order', 'refund', 'manual_update', 'correction') NOT NULL,
  old_quantity INT NOT NULL,
  new_quantity INT NOT NULL,
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_inventory_changes_product_id (product_id),
  KEY idx_inventory_changes_timestamp (timestamp),
  KEY idx_inventory_changes_product_timestamp (product_id, timestamp),
  CONSTRAINT fk_inventory_changes_product
    FOREIGN KEY (product_id)
    REFERENCES product(product_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT chk_inventory_old_quantity_non_negative CHECK (old_quantity >= 0),
  CONSTRAINT chk_inventory_new_quantity_non_negative CHECK (new_quantity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;