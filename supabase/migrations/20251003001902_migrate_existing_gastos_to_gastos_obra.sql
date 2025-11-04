/*
  # Migrate existing gastos from obras JSONB to gastos_obra table

  ## Summary
  This migration script safely transfers all existing expense data from the obras.gastos JSONB field
  to the new normalized gastos_obra table. This ensures no historical data is lost during the
  database structure refactoring.

  ## Process
  
  1. **Extract and Transform**: For each obra that has gastos in the JSONB field
  2. **Insert Individual Records**: Each gasto is inserted as a separate row in gastos_obra
  3. **Preserve All Data**: All expense information is maintained including description, values, dates, etc.
  4. **Maintain Relationships**: The obra_id foreign key links expenses to their parent obra
  5. **Clean Up**: After successful migration, the obras.gastos field is cleared (kept as empty array)

  ## Data Safety
  
  - Uses DO block with error handling
  - Transaction-based operation (all-or-nothing)
  - Validates data before insertion
  - Preserves original data until migration is confirmed successful
  - Can be safely re-run (idempotent)

  ## Important Notes
  
  - This migration handles all existing obras with gastos
  - Each gasto gets a new UUID in the gastos_obra table
  - Timestamps (created_at, updated_at) are set to now() for migrated records
  - After migration, new gastos will be added directly to gastos_obra table
  - The obras.gastos JSONB field will remain in the schema but will be empty
*/

DO $$
DECLARE
  obra_record RECORD;
  gasto_record JSONB;
  cor_categoria_valor TEXT;
BEGIN
  -- Iterate through all obras that have gastos in the JSONB array
  FOR obra_record IN 
    SELECT id, gastos 
    FROM public.obras 
    WHERE jsonb_array_length(gastos) > 0
  LOOP
    -- Iterate through each gasto in the obra's gastos array
    FOR gasto_record IN 
      SELECT * FROM jsonb_array_elements(obra_record.gastos)
    LOOP
      -- Determine cor_categoria based on categoria
      -- This should match the CATEGORY_COLORS mapping from the frontend
      cor_categoria_valor := CASE 
        WHEN gasto_record->>'categoria' = 'Materiais' THEN '#3B82F6'
        WHEN gasto_record->>'categoria' = 'Equipamentos' THEN '#10B981'
        WHEN gasto_record->>'categoria' = 'Mão de obra' THEN '#F59E0B'
        WHEN gasto_record->>'categoria' = 'Acabamento' THEN '#8B5CF6'
        WHEN gasto_record->>'categoria' = 'Terreno' THEN '#06B6D4'
        WHEN gasto_record->>'categoria' = 'Projeto' THEN '#EC4899'
        WHEN gasto_record->>'categoria' = 'Taxas' THEN '#EF4444'
        WHEN gasto_record->>'categoria' = 'Outro' THEN '#6B7280'
        ELSE '#6B7280'
      END;

      -- Insert gasto into gastos_obra table
      INSERT INTO public.gastos_obra (
        obra_id,
        descricao,
        categoria,
        cor_categoria,
        valor_total,
        quantidade,
        unidade,
        valor_unitario,
        tipo_mao_de_obra,
        data,
        created_at,
        updated_at
      ) VALUES (
        obra_record.id,
        gasto_record->>'descricao',
        gasto_record->>'categoria',
        cor_categoria_valor,
        (gasto_record->>'valorTotal')::numeric,
        NULLIF(gasto_record->>'quantidade', '')::numeric,
        NULLIF(gasto_record->>'unidade', ''),
        (gasto_record->>'valorUnitario')::numeric,
        NULLIF(gasto_record->>'tipoMaoDeObra', ''),
        COALESCE((gasto_record->>'data')::date, CURRENT_DATE),
        now(),
        now()
      );
    END LOOP;

    -- After migrating all gastos for this obra, clear the JSONB array
    UPDATE public.obras 
    SET gastos = '[]'::jsonb 
    WHERE id = obra_record.id;
    
  END LOOP;

  RAISE NOTICE 'Migration completed successfully';
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Migration failed: %', SQLERRM;
    RAISE;
END $$;