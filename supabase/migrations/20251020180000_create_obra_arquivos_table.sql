/*
  # Create obra_arquivos table for document management

  1. New Tables
    - `obra_arquivos`
      - `id` (uuid, primary key)
      - `obra_id` (uuid, foreign key to obras)
      - `user_id` (uuid, foreign key to auth.users)
      - `file_name` (text) - Original file name
      - `file_path` (text) - Storage path
      - `file_url` (text) - Public URL
      - `file_type` (text) - MIME type
      - `file_size` (bigint) - Size in bytes
      - `file_category` (text) - Category: photos, contracts, invoices, blueprints, documents
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `obra_arquivos` table
    - Add policy for authenticated users to read their own obra files
    - Add policy for authenticated users to insert files to their own obras
    - Add policy for authenticated users to delete their own obra files
    - Add policy for authenticated users to update their own obra files

  3. Indexes
    - Index on obra_id for fast file lookups per obra
    - Index on user_id for user-specific queries
    - Index on file_category for filtering by category

  4. Storage Bucket
    - Create 'obra-documents' bucket for file storage
    - Set bucket as public for file access
    - Create storage policies for authenticated users
*/

-- Create the obra_arquivos table
CREATE TABLE IF NOT EXISTS obra_arquivos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id uuid NOT NULL REFERENCES obras(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_url text NOT NULL,
  file_type text NOT NULL,
  file_size bigint NOT NULL,
  file_category text NOT NULL DEFAULT 'documents',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_obra_id ON obra_arquivos(obra_id);
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_user_id ON obra_arquivos(user_id);
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_category ON obra_arquivos(file_category);
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_created_at ON obra_arquivos(created_at DESC);

-- Enable RLS
ALTER TABLE obra_arquivos ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read files from their own obras
CREATE POLICY "Users can read own obra files"
  ON obra_arquivos
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- Policy: Users can insert files to their own obras
CREATE POLICY "Users can upload files to own obras"
  ON obra_arquivos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- Policy: Users can update their own obra files
CREATE POLICY "Users can update own obra files"
  ON obra_arquivos
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  )
  WITH CHECK (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- Policy: Users can delete their own obra files
CREATE POLICY "Users can delete own obra files"
  ON obra_arquivos
  FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- Create storage bucket for obra documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('obra-documents', 'obra-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policy: Authenticated users can upload files
CREATE POLICY "Authenticated users can upload obra documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'obra-documents'
  );

-- Storage policy: Public read access
CREATE POLICY "Public read access for obra documents"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'obra-documents');

-- Storage policy: Users can update their uploaded files
CREATE POLICY "Users can update their obra documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'obra-documents')
  WITH CHECK (bucket_id = 'obra-documents');

-- Storage policy: Users can delete their uploaded files
CREATE POLICY "Users can delete their obra documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'obra-documents');