/*
  # Create Document Templates Storage

  1. New Storage Bucket
    - `documentos_modelos` bucket for storing PDF and DOCX template files
    
  2. Security
    - Public read access for all authenticated users
    - Write access only for admin users
    - Secure file type restrictions (PDF and DOCX only)
*/

-- Create storage bucket for document templates
INSERT INTO storage.buckets (id, name, public)
VALUES ('documentos_modelos', 'documentos_modelos', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to read all files
CREATE POLICY "Anyone can view document templates"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'documentos_modelos');

-- Allow admin users to upload files
CREATE POLICY "Admins can upload document templates"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'documentos_modelos'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
    AND (storage.extension(name) = 'pdf' OR storage.extension(name) = 'docx')
  );

-- Allow admin users to update files
CREATE POLICY "Admins can update document templates"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'documentos_modelos'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Allow admin users to delete files
CREATE POLICY "Admins can delete document templates"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'documentos_modelos'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );