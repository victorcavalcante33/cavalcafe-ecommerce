/*
  # Fix profiles table constraints and triggers

  1. Changes
    - Update profiles table with proper constraints
    - Update trigger function to handle new user data correctly
    - Handle existing constraints safely

  2. Security
    - Maintain existing RLS policies
    - Ensure proper data validation
*/

-- Drop existing trigger first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Safely handle existing constraint
DO $$ BEGIN
    ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS cpf_format;
EXCEPTION
    WHEN undefined_object THEN
        NULL;
END $$;

-- Update the profiles table structure if needed
DO $$ BEGIN
    ALTER TABLE public.profiles
        ADD COLUMN IF NOT EXISTS cpf text UNIQUE,
        ADD COLUMN IF NOT EXISTS birth_date date,
        ADD COLUMN IF NOT EXISTS gender text,
        ADD COLUMN IF NOT EXISTS phone text,
        ADD COLUMN IF NOT EXISTS address_street text,
        ADD COLUMN IF NOT EXISTS address_number text,
        ADD COLUMN IF NOT EXISTS address_complement text,
        ADD COLUMN IF NOT EXISTS address_district text,
        ADD COLUMN IF NOT EXISTS address_city text,
        ADD COLUMN IF NOT EXISTS address_state text,
        ADD COLUMN IF NOT EXISTS address_zip_code text,
        ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz,
        ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now(),
        ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
EXCEPTION
    WHEN duplicate_column THEN NULL;
END $$;

-- Add constraints
DO $$ BEGIN
    ALTER TABLE public.profiles
        ADD CONSTRAINT cpf_format CHECK (cpf ~ '^\d{11}$');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE public.profiles
        ADD CONSTRAINT gender_check CHECK (gender IN ('masculino', 'feminino', 'não-binário', 'prefiro não informar'));
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- Enable RLS if not already enabled
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Recreate policies (they will be replaced if they exist)
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

CREATE POLICY "Users can read own profile"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Create updated trigger function
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (
        id,
        full_name,
        created_at
    ) VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        NOW()
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- Update function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Update trigger
DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();