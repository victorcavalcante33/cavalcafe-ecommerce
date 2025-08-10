-- Adicionar novas colunas se ainda não existirem
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS cpf text UNIQUE,
ADD COLUMN IF NOT EXISTS birth_date date,
ADD COLUMN IF NOT EXISTS gender text CHECK (gender IN ('masculino', 'feminino', 'não-binário', 'prefiro não informar')),
ADD COLUMN IF NOT EXISTS address_street text,
ADD COLUMN IF NOT EXISTS address_number text,
ADD COLUMN IF NOT EXISTS address_complement text,
ADD COLUMN IF NOT EXISTS address_district text,
ADD COLUMN IF NOT EXISTS address_city text,
ADD COLUMN IF NOT EXISTS address_state text,
ADD COLUMN IF NOT EXISTS address_zip_code text,
ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz;

-- Só crie a constraint do CPF se ainda não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.table_constraints 
    WHERE constraint_name = 'cpf_format' 
      AND table_name = 'profiles'
  ) THEN
    ALTER TABLE profiles
    ADD CONSTRAINT cpf_format CHECK (cpf ~ '^\d{11}$');
  END IF;
END $$;
