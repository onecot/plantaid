-- Create diagnoses table for storing plant disease detection history
CREATE TABLE IF NOT EXISTS diagnoses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    has_leaf BOOLEAN NOT NULL DEFAULT false,
    message TEXT,
    disease TEXT,
    confidence TEXT,
    severity TEXT,
    recommendations JSONB,
    note TEXT,
    model TEXT,
    tokens_used INTEGER DEFAULT 0,
    type TEXT CHECK (type IN ('diseased', 'healthy', 'no_leaf')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migration: Add note column if it doesn't exist
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS note TEXT;

-- Create index for faster queries by user_id
CREATE INDEX IF NOT EXISTS idx_diagnoses_user_id ON diagnoses(user_id);

-- Create index for filtering by type
CREATE INDEX IF NOT EXISTS idx_diagnoses_type ON diagnoses(type);

-- Create index for filtering by created_at
CREATE INDEX IF NOT EXISTS idx_diagnoses_created_at ON diagnoses(created_at DESC);

-- Enable Row Level Security
ALTER TABLE diagnoses ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only read their own diagnoses
CREATE POLICY "Users can view their own diagnoses"
    ON diagnoses
    FOR SELECT
    USING (auth.uid() = user_id);

-- Create policy: Users can only insert their own diagnoses
CREATE POLICY "Users can insert their own diagnoses"
    ON diagnoses
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can delete their own diagnoses (optional)
CREATE POLICY "Users can delete their own diagnoses"
    ON diagnoses
    FOR DELETE
    USING (auth.uid() = user_id);
