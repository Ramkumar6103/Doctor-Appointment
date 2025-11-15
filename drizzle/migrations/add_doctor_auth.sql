-- Add authentication fields to doctors table
ALTER TABLE doctors 
ADD COLUMN IF NOT EXISTS password VARCHAR(255) NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS license_number VARCHAR(50),
ADD COLUMN IF NOT EXISTS is_active VARCHAR(10) DEFAULT 'true',
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW() NOT NULL,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW() NOT NULL;

-- Make email unique and not null
ALTER TABLE doctors 
ALTER COLUMN email SET NOT NULL,
ADD CONSTRAINT doctors_email_unique UNIQUE (email);

-- Update existing doctors with default password (should be changed)
UPDATE doctors SET password = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VcSn9Vu/.' WHERE password = '';