/*
  # Add tipo_mao_de_obra field to gastos

  1. Changes
    - This migration adds support for the `tipo_mao_de_obra` field in the gastos JSONB array
    - The field is optional and only applies when the gasto category is "Mão de obra"
    - Possible values: "Empreita", "Diaria", "Outro"
    
  2. Notes
    - This is a documentation migration only since gastos are stored as JSONB
    - The JSONB structure is flexible and automatically supports new fields
    - No schema changes are required as gastos are stored within the obras table
    - Existing gastos without this field will continue to work normally
    - New gastos with category "Mão de obra" will include the tipo_mao_de_obra field
    
  3. Backward Compatibility
    - All existing gastos remain valid without this field
    - Application code handles the optional nature of this field
    - Frontend validates this field only when category is "Mão de obra"
*/

-- No schema changes needed since gastos are stored as JSONB
-- This migration serves as documentation for the new field structure

-- Example of the new gasto structure with tipo_mao_de_obra:
-- {
--   "id": "123",
--   "descricao": "Pedreiro",
--   "valorTotal": 1500.00,
--   "categoria": "Mão de obra",
--   "tipoMaoDeObra": "Diaria",
--   "data": "2025-10-02",
--   "obraId": "456"
-- }
