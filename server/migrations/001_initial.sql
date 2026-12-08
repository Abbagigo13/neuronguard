CREATE TABLE IF NOT EXISTS ng_users (
  id VARCHAR(191) PRIMARY KEY,
  open_id VARCHAR(191) NOT NULL UNIQUE,
  email VARCHAR(320) NULL,
  name VARCHAR(191) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ng_workspaces (
  id CHAR(36) PRIMARY KEY,
  owner_user_id VARCHAR(191) NOT NULL,
  name VARCHAR(191) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_user_id) REFERENCES ng_users(id)
);

CREATE TABLE IF NOT EXISTS ng_workspace_members (
  workspace_id CHAR(36) NOT NULL,
  user_id VARCHAR(191) NOT NULL,
  role ENUM('owner','admin','member','viewer') NOT NULL DEFAULT 'member',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (workspace_id, user_id),
  FOREIGN KEY (workspace_id) REFERENCES ng_workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES ng_users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ng_runs (
  id VARCHAR(191) PRIMARY KEY,
  workspace_id CHAR(36) NOT NULL,
  payload JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workspace_id) REFERENCES ng_workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ng_reports (
  id VARCHAR(191) PRIMARY KEY,
  workspace_id CHAR(36) NOT NULL,
  run_id VARCHAR(191) NOT NULL,
  decision ENUM('Pass','Warning','Block') NOT NULL,
  payload JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workspace_id) REFERENCES ng_workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ng_observations (
  id CHAR(36) PRIMARY KEY,
  workspace_id CHAR(36) NOT NULL,
  network VARCHAR(64) NOT NULL,
  netuid INT NOT NULL,
  block_number BIGINT NULL,
  status ENUM('live','stale','unavailable') NOT NULL,
  payload JSON NOT NULL,
  observed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_observations_workspace (workspace_id, netuid, observed_at),
  FOREIGN KEY (workspace_id) REFERENCES ng_workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ng_billing_customers (
  user_id VARCHAR(191) PRIMARY KEY,
  workspace_id CHAR(36) NOT NULL,
  stripe_customer_id VARCHAR(191) NULL UNIQUE,
  stripe_subscription_id VARCHAR(191) NULL UNIQUE,
  plan VARCHAR(64) NOT NULL DEFAULT 'free',
  status VARCHAR(64) NOT NULL DEFAULT 'inactive',
  current_period_end TIMESTAMP NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES ng_users(id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id) REFERENCES ng_workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ng_processed_webhook_events (
  event_id VARCHAR(191) PRIMARY KEY,
  event_type VARCHAR(128) NOT NULL,
  processed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ng_wallet_addresses (
  user_id VARCHAR(191) NOT NULL,
  network ENUM('testnet','mainnet') NOT NULL,
  address VARCHAR(128) NOT NULL,
  connected_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, network),
  FOREIGN KEY (user_id) REFERENCES ng_users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ng_transaction_intents (
  id CHAR(36) PRIMARY KEY,
  user_id VARCHAR(191) NOT NULL,
  workspace_id CHAR(36) NOT NULL,
  network ENUM('testnet','mainnet') NOT NULL,
  action VARCHAR(64) NOT NULL,
  netuid INT NULL,
  payload JSON NOT NULL,
  status ENUM('preview','awaiting_signature','signed','broadcast','rejected') NOT NULL DEFAULT 'preview',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES ng_users(id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id) REFERENCES ng_workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ng_audit_events (
  id CHAR(36) PRIMARY KEY,
  user_id VARCHAR(191) NULL,
  workspace_id CHAR(36) NULL,
  event_type VARCHAR(128) NOT NULL,
  payload JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_workspace (workspace_id, created_at),
  FOREIGN KEY (user_id) REFERENCES ng_users(id) ON DELETE SET NULL,
  FOREIGN KEY (workspace_id) REFERENCES ng_workspaces(id) ON DELETE SET NULL
);
