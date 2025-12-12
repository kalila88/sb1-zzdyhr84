/*
  # Sales Dashboard Schema

  ## Overview
  Creates a complete sales reporting system with products and sales tracking.
  All monetary values are stored in Indonesian Rupiah (IDR).

  ## Tables Created

  ### 1. Products Table
  Stores product information including costs and retail prices.
  - `id` (uuid, primary key) - Unique product identifier
  - `name` (text) - Product name
  - `cost` (numeric) - Cost price in IDR
  - `retail_price` (numeric) - Selling price in IDR
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ### 2. Sales Table
  Records individual sales transactions with product references.
  - `id` (uuid, primary key) - Unique sale identifier
  - `product_id` (uuid, foreign key) - Reference to products table
  - `quantity` (integer) - Quantity sold
  - `sale_date` (date) - Date of sale
  - `sales_source` (text) - Traffic source/channel of sale
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated users to manage their data
  - Public read access for dashboard viewing

  ## Notes
  - All prices use numeric type for precision
  - Includes indexes for optimized reporting queries
  - Cascading delete ensures data integrity
*/

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  cost numeric(15, 2) NOT NULL DEFAULT 0,
  retail_price numeric(15, 2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create sales table
CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1,
  sale_date date NOT NULL DEFAULT CURRENT_DATE,
  sales_source text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_sale_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_sales_source ON sales(sales_source);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Products policies - Allow all operations for public access (you can restrict this later)
CREATE POLICY "Allow public read access to products"
  ON products FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to products"
  ON products FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to products"
  ON products FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to products"
  ON products FOR DELETE
  TO public
  USING (true);

-- Sales policies - Allow all operations for public access (you can restrict this later)
CREATE POLICY "Allow public read access to sales"
  ON sales FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to sales"
  ON sales FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to sales"
  ON sales FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to sales"
  ON sales FOR DELETE
  TO public
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sales_updated_at BEFORE UPDATE ON sales
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
