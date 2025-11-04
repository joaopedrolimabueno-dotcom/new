/*
  # Create gastos_obra table for individual expense tracking

  ## Summary
  This migration creates a dedicated table to store individual expenses (gastos) for each construction project (obra).
  Each expense is saved as a separate database record, ensuring data integrity and preventing accidental data loss.
  Expenses are only deleted when explicitly removed by the user or when the parent obra is deleted.

  ## New Tables
  
  ### `gastos_obra`
  Stores individual expense records with complete details:
  - `id` (uuid, primary key) - Unique identifier for each expense
  - `obra_id` (uuid, foreign key) - Links expense to its parent obra
  - `descricao` (text, required) - Description of the expense
  - `categoria` (text, required) - Category (e.g., Materiais, Mão de obra, Equipamentos)
  - `cor_categoria` (text) - Color code for the category used in charts
  - `valor_total` (numeric, required) - Total value of the expense
  - `quantidade` (numeric, optional) - Quantity purchased
  - `unidade` (text, optional) - Unit of measurement (e.g., Unidade, m², Kg)
  - `valor_unitario` (numeric, required) - Unit price (automatically calculated or manually entered)
  - `tipo_mao_de_obra` (text, optional) - Type of labor when categoria is "Mão de obra" (Empreita, Diaria, Outro)
  - `data` (date, required) - Date when the expense occurred
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ## Security
  
  ### Row Level Security (RLS)
  - RLS is enabled on the gastos_obra table to ensure users can only access expenses from their own obras
  - Four policies are created for SELECT, INSERT, UPDATE, and DELETE operations
  - All policies verify that the obra_id belongs to the authenticated user through a subquery
  - This prevents unauthorized access to expense data from other users

  ## Data Integrity
  
  ### Foreign Key Constraints
  - The obra_id column has a foreign key constraint to obras.id
  - ON DELETE CASCADE ensures that when an obra is deleted, all its expenses are automatically deleted
  - This maintains referential integrity and prevents orphaned expense records

  ### Check Constraints
  - valor_total must be greater than 0
  - valor_unitario must be greater than 0
  - These constraints prevent invalid financial data from being stored

  ## Automation
  
  ### Triggers
  - A trigger automatically updates the updated_at timestamp whenever a record is modified
  - This provides audit trail functionality for tracking when expenses were last changed

  ## Performance
  
  ### Indexes
  - Primary key index on id for fast lookups
  - Index on obra_id for efficient queries filtering by construction project
  - Index on data for date-based filtering and sorting
  - Index on categoria for category-based aggregations
  - Composite index on (obra_id, data DESC) for common queries that filter by obra and sort by date

  ## Important Notes
  
  1. **Data Safety**: Expenses are never lost accidentally - only through explicit deletion
  2. **User Isolation**: RLS policies ensure complete data isolation between users
  3. **Referential Integrity**: Foreign key constraints maintain data consistency
  4. **Audit Trail**: created_at and updated_at provide complete tracking of record lifecycle
*/

-- Create gastos_obra table
CREATE TABLE IF NOT EXISTS public.gastos_obra (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id uuid NOT NULL REFERENCES public.obras(id) ON DELETE CASCADE,
  descricao text NOT NULL,
  categoria text NOT NULL,
  cor_categoria text,
  valor_total numeric NOT NULL CHECK (valor_total > 0),
  quantidade numeric,
  unidade text,
  valor_unitario numeric NOT NULL CHECK (valor_unitario > 0),
  tipo_mao_de_obra text,
  data date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_gastos_obra_obra_id ON public.gastos_obra(obra_id);
CREATE INDEX IF NOT EXISTS idx_gastos_obra_data ON public.gastos_obra(data);
CREATE INDEX IF NOT EXISTS idx_gastos_obra_categoria ON public.gastos_obra(categoria);
CREATE INDEX IF NOT EXISTS idx_gastos_obra_obra_id_data ON public.gastos_obra(obra_id, data DESC);

-- Enable Row Level Security
ALTER TABLE public.gastos_obra ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view expenses from their own obras
CREATE POLICY "Users can view gastos from own obras"
  ON public.gastos_obra
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can insert expenses to their own obras
CREATE POLICY "Users can insert gastos to own obras"
  ON public.gastos_obra
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can update expenses from their own obras
CREATE POLICY "Users can update gastos from own obras"
  ON public.gastos_obra
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can delete expenses from their own obras
CREATE POLICY "Users can delete gastos from own obras"
  ON public.gastos_obra
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- Trigger for automatic updated_at timestamp
CREATE TRIGGER gastos_obra_updated_at
  BEFORE UPDATE ON public.gastos_obra
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();