-- Create links table for URL shortener
CREATE TABLE public.links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  url TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  last_clicked TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT code_format CHECK (code ~ '^[A-Za-z0-9]{6,8}$')
);

-- Enable Row Level Security (RLS will be permissive for this public demo)
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view links
CREATE POLICY "Anyone can view links"
  ON public.links
  FOR SELECT
  USING (true);

-- Allow anyone to create links
CREATE POLICY "Anyone can create links"
  ON public.links
  FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update links (for click tracking)
CREATE POLICY "Anyone can update links"
  ON public.links
  FOR UPDATE
  USING (true);

-- Allow anyone to delete links
CREATE POLICY "Anyone can delete links"
  ON public.links
  FOR DELETE
  USING (true);

-- Create index on code for faster lookups
CREATE INDEX idx_links_code ON public.links(code);

-- Create function to generate random code
CREATE OR REPLACE FUNCTION public.generate_short_code()
RETURNS TEXT
LANGUAGE plpgsql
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