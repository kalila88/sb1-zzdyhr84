/*
  # Add Expenses Tracking

  ## Overview
  Adds expense management to track business costs like advertising, shipping, and operational expenses.
  Expenses reduce the net profit calculation in the dashboard.

  ## Tables Created

  ### 1. Expenses Table
  - `id` (uuid, primary key) - Unique identifier
  - `description` (text) - Description of the expense
  - `amount` (numeric) - Expense amount in IDR
  - `expense_date` (date) - Date of the expense
  - `category` (text) - Expense category (e.g., Iklan, Ongkir, Operasional)
  - `notes` (text, nullable) - Additional notes about the expense
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on expenses table
  - Add policies for public access

  ## Notes
  - Expenses are subtracted from revenue to calculate net profit
  - Categories help organize different types of business costs
  - All amounts are in Indonesian Rupiah (IDR)
*/

-- Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  description text NOT NULL,
  amount numeric(15, 2) NOT NULL CHECK (amount >= 0),
  expense_date date NOT NULL DEFAULT CURRENT_DATE,
  category text NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);

-- Enable Row Level Security
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Expenses policies
CREATE POLICY "Allow public read access to expenses"
  ON expenses FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to expenses"
  ON expenses FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to expenses"
  ON expenses FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to expenses"
  ON expenses FOR DELETE
  TO public
  USING (true);
