/*
  # Add Payment Methods, Shop Names, and Buyer Information

  ## Overview
  Adds comprehensive order tracking with payment methods, shop names, buyer information, and tracking numbers.

  ## Tables Created

  ### 1. Payment Methods Table
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Payment method name (e.g., Cash, Transfer Bank, E-wallet)
  - `created_at` (timestamptz) - Record creation timestamp

  ### 2. Shop Names Table
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Shop/store name
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. Returns Table
  - `id` (uuid, primary key) - Unique identifier
  - `sale_id` (uuid, foreign key) - Reference to original sale
  - `quantity` (integer) - Quantity returned
  - `reason` (text) - Return reason
  - `status` (text) - Return status (pending, approved, completed, cancelled)
  - `return_date` (date) - Date of return
  - `created_at` (timestamptz) - Record creation timestamp

  ## Changes to Sales Table
  - Add buyer_name field
  - Add no_resi (tracking number) field
  - Add payment_method_id foreign key
  - Add shop_name_id foreign key

  ## Security
  - Enable RLS on all new tables
  - Add policies for public access

  ## Notes
  - Includes default payment methods and shop names
  - All fields allow null for backwards compatibility
*/

-- Create payment_methods table
CREATE TABLE IF NOT EXISTS payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Insert default payment methods
INSERT INTO payment_methods (name) VALUES
  ('Cash'),
  ('Transfer Bank'),
  ('E-wallet (GoPay)'),
  ('E-wallet (OVO)'),
  ('E-wallet (Dana)'),
  ('E-wallet (ShopeePay)'),
  ('Kartu Kredit'),
  ('Kartu Debit'),
  ('COD (Cash on Delivery)'),
  ('Lainnya')
ON CONFLICT (name) DO NOTHING;

-- Create shop_names table
CREATE TABLE IF NOT EXISTS shop_names (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Insert default shop names
INSERT INTO shop_names (name) VALUES
  ('Toko Utama'),
  ('Cabang 1'),
  ('Cabang 2'),
  ('Online Store'),
  ('Marketplace')
ON CONFLICT (name) DO NOTHING;

-- Create returns table
CREATE TABLE IF NOT EXISTS returns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1,
  reason text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  return_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Add new columns to sales table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'buyer_name'
  ) THEN
    ALTER TABLE sales ADD COLUMN buyer_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'no_resi'
  ) THEN
    ALTER TABLE sales ADD COLUMN no_resi text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'payment_method_id'
  ) THEN
    ALTER TABLE sales ADD COLUMN payment_method_id uuid REFERENCES payment_methods(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'shop_name_id'
  ) THEN
    ALTER TABLE sales ADD COLUMN shop_name_id uuid REFERENCES shop_names(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_sales_payment_method_id ON sales(payment_method_id);
CREATE INDEX IF NOT EXISTS idx_sales_shop_name_id ON sales(shop_name_id);
CREATE INDEX IF NOT EXISTS idx_sales_buyer_name ON sales(buyer_name);
CREATE INDEX IF NOT EXISTS idx_sales_no_resi ON sales(no_resi);
CREATE INDEX IF NOT EXISTS idx_returns_sale_id ON returns(sale_id);
CREATE INDEX IF NOT EXISTS idx_returns_status ON returns(status);

-- Enable Row Level Security
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_names ENABLE ROW LEVEL SECURITY;
ALTER TABLE returns ENABLE ROW LEVEL SECURITY;

-- Payment methods policies
CREATE POLICY "Allow public read access to payment methods"
  ON payment_methods FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to payment methods"
  ON payment_methods FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to payment methods"
  ON payment_methods FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to payment methods"
  ON payment_methods FOR DELETE
  TO public
  USING (true);

-- Shop names policies
CREATE POLICY "Allow public read access to shop names"
  ON shop_names FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to shop names"
  ON shop_names FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to shop names"
  ON shop_names FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to shop names"
  ON shop_names FOR DELETE
  TO public
  USING (true);

-- Returns policies
CREATE POLICY "Allow public read access to returns"
  ON returns FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to returns"
  ON returns FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to returns"
  ON returns FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to returns"
  ON returns FOR DELETE
  TO public
  USING (true);
