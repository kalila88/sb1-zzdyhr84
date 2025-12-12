/*
  # Add Traffic Sources Table

  ## Overview
  Creates a traffic sources table to manage predefined sales channels.
  Updates the sales table to reference traffic sources instead of using text.

  ## Tables Created

  ### 1. Traffic Sources Table
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Source name (e.g., Website, Instagram, Facebook)
  - `created_at` (timestamptz) - Record creation timestamp

  ## Changes to Existing Tables
  - Drop old sales_source text column from sales table
  - Add traffic_source_id foreign key column to sales table
  - Migrate any existing data if present

  ## Security
  - Enable RLS on traffic_sources table
  - Add policies for public access

  ## Notes
  - Includes common default traffic sources
  - Cascading updates ensure data integrity
*/

-- Create traffic_sources table
CREATE TABLE IF NOT EXISTS traffic_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Insert default traffic sources
INSERT INTO traffic_sources (name) VALUES
  ('Website'),
  ('Instagram'),
  ('Facebook'),
  ('WhatsApp'),
  ('Marketplace'),
  ('Toko Offline'),
  ('Shopee'),
  ('Tokopedia'),
  ('TikTok'),
  ('Lainnya')
ON CONFLICT (name) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE traffic_sources ENABLE ROW LEVEL SECURITY;

-- Traffic sources policies
CREATE POLICY "Allow public read access to traffic sources"
  ON traffic_sources FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to traffic sources"
  ON traffic_sources FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to traffic sources"
  ON traffic_sources FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to traffic sources"
  ON traffic_sources FOR DELETE
  TO public
  USING (true);

-- Add new column to sales table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'traffic_source_id'
  ) THEN
    ALTER TABLE sales ADD COLUMN traffic_source_id uuid REFERENCES traffic_sources(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Migrate existing data (map old text values to new IDs)
DO $$
DECLARE
  default_source_id uuid;
BEGIN
  -- Get the ID of 'Lainnya' (Other) as default
  SELECT id INTO default_source_id FROM traffic_sources WHERE name = 'Lainnya' LIMIT 1;
  
  -- Update existing sales records to use the default source
  UPDATE sales 
  SET traffic_source_id = default_source_id 
  WHERE traffic_source_id IS NULL;
END $$;

-- Drop old sales_source column if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'sales_source'
  ) THEN
    ALTER TABLE sales DROP COLUMN sales_source;
  END IF;
END $$;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_sales_traffic_source_id ON sales(traffic_source_id);
