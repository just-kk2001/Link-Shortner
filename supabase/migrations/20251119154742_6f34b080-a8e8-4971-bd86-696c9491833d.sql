-- Fix search_path for generate_short_code function
CREATE OR REPLACE FUNCTION public.generate_short_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  result TEXT := '';
  i INTEGER;
  code_length INTEGER;
BEGIN
  -- Generate random code of length 6-8
  code_length := 6 + floor(random() * 3)::INTEGER;
  
  FOR i IN 1..code_length LOOP
    result := result || substr(chars, 1 + floor(random() * length(chars))::INTEGER, 1);
  END LOOP;
  
  RETURN result;
END;
$$;