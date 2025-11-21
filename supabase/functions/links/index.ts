import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.83.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // GET /api/links - List all links
    if (req.method === 'GET') {
      console.log('Fetching all links');
      
      const { data, error } = await supabase
        .from('links')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching links:', error);
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify(data),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // POST /api/links - Create a new link
    if (req.method === 'POST') {
      const body = await req.json();
      const { url, code } = body;

      console.log('Creating new link:', { url, code });

      // Validate URL
      if (!url || typeof url !== 'string') {
        return new Response(
          JSON.stringify({ error: 'Invalid URL provided' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Validate URL format
      try {
        new URL(url);
      } catch {
        return new Response(
          JSON.stringify({ error: 'Invalid URL format' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      let finalCode = code;

      // If custom code provided, validate it
      if (code) {
        const codeRegex = /^[A-Za-z0-9]{6,8}$/;
        if (!codeRegex.test(code)) {
          return new Response(
            JSON.stringify({ error: 'Custom code must be 6-8 alphanumeric characters' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Check if code already exists
        const { data: existing } = await supabase
          .from('links')
          .select('code')
          .eq('code', code)
          .maybeSingle();

        if (existing) {
          return new Response(
            JSON.stringify({ error: 'This custom code is already taken' }),
            { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        finalCode = code;
      } else {
        // Generate random code
        let attempts = 0;
        const maxAttempts = 10;

        while (attempts < maxAttempts) {
          const { data: generatedCode, error: genError } = await supabase
            .rpc('generate_short_code');

          if (genError) {
            console.error('Error generating code:', genError);
            return new Response(
              JSON.stringify({ error: 'Failed to generate short code' }),
              { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }

          // Check if generated code is unique
          const { data: existing } = await supabase
            .from('links')
            .select('code')
            .eq('code', generatedCode)
            .maybeSingle();

          if (!existing) {
            finalCode = generatedCode;
            break;
          }

          attempts++;
        }

        if (!finalCode) {
          return new Response(
            JSON.stringify({ error: 'Failed to generate unique code' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      // Insert the link
      const { data: newLink, error: insertError } = await supabase
        .from('links')
        .insert({ url, code: finalCode })
        .select()
        .single();

      if (insertError) {
        console.error('Error inserting link:', insertError);
        return new Response(
          JSON.stringify({ error: insertError.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Link created successfully:', newLink);

      return new Response(
        JSON.stringify(newLink),
        { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
