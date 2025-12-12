/*
  # Add Order Status Tracking

  ## Overview
  Adds order status management to track the fulfillment lifecycle of sales.

  ## Tables Created

  ### 1. Order Statuses Table
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Status name in Indonesian
  - `created_at` (timestamptz) - Record creation timestamp

  ## Changes to Sales Table
  - Add order_status_id foreign key to sales table

  ## Security
  - Enable RLS on order_statuses table
  - Add policies for public access

  ## Notes
  - Includes default order statuses for Indonesian order workflow
  - Status workflow: Perlu Dikirim → Telah Dikirim → Di Terima → Selesai
  - Alternative statuses: Cancel, Retur
*/

-- Create order_statuses table
CREATE TABLE IF NOT EXISTS order_statuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Insert default order statuses
INSERT INTO order_statuses (name) VALUES
  ('Perlu Dikirim'),
  ('Telah Dikirim'),
  ('Di Terima'),
  ('Selesai'),
  ('Cancel'),
  ('Retur')
ON CONFLICT (name) DO NOTHING;

-- Add status column to sales table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'order_status_id'
  ) THEN
    ALTER TABLE sales ADD COLUMN order_status_id uuid REFERENCES order_statuses(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Set default status for existing sales
DO $$
DECLARE
  default_status_id uuid;
BEGIN
  SELECT id INTO default_status_id FROM order_statuses WHERE name = 'Selesai' LIMIT 1;
  
  UPDATE sales 
  SET order_status_id = default_status_id 
  WHERE order_status_id IS NULL;
END $$;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_sales_order_status_id ON sales(order_status_id);

-- Enable Row Level Security
ALTER TABLE order_statuses ENABLE ROW LEVEL SECURITY;

-- Order statuses policies
CREATE POLICY "Allow public read access to order statuses"
  ON order_statuses FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to order statuses"
  ON order_statuses FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to order statuses"
  ON order_statuses FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to order statuses"
  ON order_statuses FOR DELETE
  TO public
  USING (true);
