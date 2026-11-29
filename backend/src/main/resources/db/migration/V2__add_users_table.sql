-- V2__add_users_table.sql
-- Add users table and link transactions and budgets to specific users for multi-tenant isolation

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Insert default demo user (password: demo123, hashed with BCrypt)
-- Hash generated using standard BCrypt strength 10
INSERT INTO users (id, email, password_hash, full_name)
VALUES (1, 'demo@spendwise.local', '$2a$10$eE0/4QpM57c2kHQg6vC9x.U70JmZ3lE7VjH2b9y3F9J3R9f1Z3f9.', 'SpendWise Demo User')
ON CONFLICT (id) DO NOTHING;

-- Add user_id column to transactions if not already present
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS user_id BIGINT;
UPDATE transactions SET user_id = 1 WHERE user_id IS NULL;
ALTER TABLE transactions ALTER COLUMN user_id SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_transactions_user'
    ) THEN
        ALTER TABLE transactions ADD CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);

-- Add user_id column to budgets if not already present
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS user_id BIGINT;
UPDATE budgets SET user_id = 1 WHERE user_id IS NULL;
ALTER TABLE budgets ALTER COLUMN user_id SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_budgets_user'
    ) THEN
        ALTER TABLE budgets ADD CONSTRAINT fk_budgets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Drop old global unique constraint on (category, month_key) and replace with per-user unique constraint
ALTER TABLE budgets DROP CONSTRAINT IF EXISTS uq_budgets_category_month;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'uq_budgets_user_category_month'
    ) THEN
        ALTER TABLE budgets ADD CONSTRAINT uq_budgets_user_category_month UNIQUE (user_id, category, month_key);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_budgets_user_id ON budgets(user_id);
