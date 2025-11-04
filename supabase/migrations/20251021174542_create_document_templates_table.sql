/*
  # Create Document Templates Table

  1. New Table
    - `document_templates` - stores metadata for document templates
      - `id` (uuid, primary key)
      - `nome` (text) - template name
      - `descricao` (text) - template description
      - `pdf_path` (text) - path to PDF file in storage
      - `docx_path` (text) - path to DOCX file in storage
      - `ordem` (integer) - display order
      - `ativo` (boolean) - whether template is active
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS
    - All authenticated users can read active templates
    - Only admins can create, update, or delete templates
*/

CREATE TABLE IF NOT EXISTS document_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  descricao text NOT NULL,
  pdf_path text NOT NULL,
  docx_path text NOT NULL,
  ordem integer DEFAULT 0,
  ativo boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE document_templates ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read active templates
CREATE POLICY "Users can view active document templates"
  ON document_templates
  FOR SELECT
  TO authenticated
  USING (ativo = true);

-- Allow admins to insert new templates
CREATE POLICY "Admins can insert document templates"
  ON document_templates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Allow admins to update templates
CREATE POLICY "Admins can update document templates"
  ON document_templates
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Allow admins to delete templates
CREATE POLICY "Admins can delete document templates"
  ON document_templates
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Insert initial document templates
INSERT INTO document_templates (nome, descricao, pdf_path, docx_path, ordem) VALUES
  ('Contrato de Prestação de Serviços', 'Contrato genérico para prestação de serviços em obras e reformas.', 'contrato_prestacao_servicos.pdf', 'contrato_prestacao_servicos.docx', 1),
  ('Contrato de Empreitada', 'Contrato entre construtor e cliente para execução de obra com preço e prazos definidos.', 'contrato_empreitada.pdf', 'contrato_empreitada.docx', 2),
  ('Contrato de Construção Residencial', 'Modelo para construção de casas e edificações residenciais.', 'contrato_construcao_residencial.pdf', 'contrato_construcao_residencial.docx', 3),
  ('Contrato de Reforma', 'Documento padrão para serviços de reforma e melhoria de imóveis.', 'contrato_reforma.pdf', 'contrato_reforma.docx', 4),
  ('Contrato de Compra e Venda de Imóvel', 'Acordo entre comprador e vendedor de um imóvel já construído.', 'contrato_compra_venda_imovel.pdf', 'contrato_compra_venda_imovel.docx', 5),
  ('Contrato de Compra e Venda de Terreno', 'Modelo específico para compra e venda de terrenos urbanos ou rurais.', 'contrato_compra_venda_terreno.pdf', 'contrato_compra_venda_terreno.docx', 6),
  ('Contrato de Cessão de Direitos', 'Instrumento jurídico para transferência de direitos sobre imóvel ou terreno.', 'contrato_cessao_direitos.pdf', 'contrato_cessao_direitos.docx', 7),
  ('Contrato de Locação de Equipamentos', 'Acordo de locação de máquinas, ferramentas e equipamentos de construção.', 'contrato_locacao_equipamentos.pdf', 'contrato_locacao_equipamentos.docx', 8),
  ('Ficha de Cadastro de Cliente', 'Documento para registro de informações e dados do contratante.', 'ficha_cadastro_cliente.pdf', 'ficha_cadastro_cliente.docx', 9),
  ('Termo de Entrega de Obra', 'Declaração formal de conclusão e entrega da obra ao cliente.', 'termo_entrega_obra.pdf', 'termo_entrega_obra.docx', 10),
  ('Declaração de Responsabilidade Técnica', 'Modelo de termo para formalização da responsabilidade técnica do profissional.', 'declaracao_responsabilidade_tecnica.pdf', 'declaracao_responsabilidade_tecnica.docx', 11),
  ('Modelo de Orçamento de Obra', 'Planilha base para cálculo e detalhamento de custos de construção.', 'modelo_orcamento_obra.pdf', 'modelo_orcamento_obra.docx', 12)
ON CONFLICT DO NOTHING;