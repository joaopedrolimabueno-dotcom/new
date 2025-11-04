/*
  # Adicionar campos de trial e controle de acesso

  1. Modificações na tabela profiles
    - `trial_start_date` (timestamptz) - Data de início do período de teste
    - `trial_end_date` (timestamptz) - Data de fim do período de teste
    - `has_active_subscription` (boolean) - Indica se tem assinatura ativa
    - `subscription_expires_at` (timestamptz) - Data de expiração da assinatura
  
  2. Funcionalidade
    - Usuários recebem 7 dias de trial ao se cadastrar
    - Sistema verifica se trial está ativo ou se tem assinatura válida
    - Bloqueia acesso após expiração do trial sem assinatura

  3. Segurança
    - Campos são gerenciados pelo sistema, não pelo usuário
*/

-- Adicionar campos de trial e assinatura
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'trial_start_date'
  ) THEN
    ALTER TABLE profiles ADD COLUMN trial_start_date timestamptz DEFAULT now();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'trial_end_date'
  ) THEN
    ALTER TABLE profiles ADD COLUMN trial_end_date timestamptz DEFAULT (now() + interval '7 days');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'has_active_subscription'
  ) THEN
    ALTER TABLE profiles ADD COLUMN has_active_subscription boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'subscription_expires_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN subscription_expires_at timestamptz;
  END IF;
END $$;

-- Atualizar perfis existentes para ter trial ativo
UPDATE profiles 
SET 
  trial_start_date = now(),
  trial_end_date = now() + interval '7 days',
  has_active_subscription = false
WHERE trial_start_date IS NULL;

-- Criar função para verificar se usuário tem acesso
CREATE OR REPLACE FUNCTION check_user_access(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  has_access boolean;
  profile_record profiles%ROWTYPE;
BEGIN
  -- Buscar perfil do usuário
  SELECT * INTO profile_record FROM profiles WHERE id = user_id;
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  -- Verificar se tem assinatura ativa
  IF EXISTS (
    SELECT 1 FROM stripe_user_subscriptions sus
    JOIN stripe_customers sc ON sus.customer_id = sc.customer_id
    WHERE sc.user_id = user_id 
    AND sus.subscription_status IN ('active', 'trialing')
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se está dentro do período de trial
  IF profile_record.trial_end_date IS NOT NULL AND profile_record.trial_end_date > now() THEN
    RETURN true;
  END IF;

  -- Não tem acesso
  RETURN false;
END;
$$;

-- Criar view para verificar acesso do usuário autenticado
CREATE OR REPLACE VIEW user_access_status AS
SELECT 
  p.id,
  p.trial_start_date,
  p.trial_end_date,
  p.has_active_subscription,
  p.subscription_expires_at,
  CASE 
    WHEN p.trial_end_date > now() THEN 'trial'
    WHEN sus.subscription_status IN ('active', 'trialing') THEN 'subscribed'
    ELSE 'expired'
  END as access_status,
  CASE 
    WHEN p.trial_end_date > now() THEN true
    WHEN sus.subscription_status IN ('active', 'trialing') THEN true
    ELSE false
  END as has_access,
  sus.subscription_status,
  sus.current_period_end
FROM profiles p
LEFT JOIN stripe_customers c ON p.id = c.user_id AND c.deleted_at IS NULL
LEFT JOIN stripe_subscriptions ss ON c.customer_id = ss.customer_id AND ss.deleted_at IS NULL
LEFT JOIN stripe_user_subscriptions sus ON c.customer_id = sus.customer_id
WHERE p.id = auth.uid();

-- Habilitar RLS na view
ALTER VIEW user_access_status SET (security_barrier = true);

-- Conceder acesso à view
GRANT SELECT ON user_access_status TO authenticated;