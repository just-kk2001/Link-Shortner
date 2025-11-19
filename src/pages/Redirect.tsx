import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Link2 } from "lucide-react";

const Redirect = () => {
  const { code } = useParams<{ code: string }>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (code) {
      handleRedirect();
    }
  }, [code]);

  const handleRedirect = async () => {
    try {
      // First, get the link
      const { data: link, error: fetchError } = await supabase
        .from("links")
        .select("*")
        .eq("code", code)
        .single();

      if (fetchError) {
        if (fetchError.code === "PGRST116") {
          setError("404 - Link not found");
          return;
        }
        throw fetchError;
      }

      if (!link) {
        setError("404 - Link not found");
        return;
      }

      // Update click count and last_clicked
      await supabase
        .from("links")
        .update({
          clicks: link.clicks + 1,
          last_clicked: new Date().toISOString(),
        })
        .eq("code", code);

      // Perform redirect
      window.location.href = link.url;
    } catch (error: any) {
      console.error("Redirect error:", error);
      setError("An error occurred while redirecting");
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <Link2 className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
          <h1 className="text-6xl font-bold mb-4">{error.startsWith("404") ? "404" : "Error"}</h1>
          <p className="text-xl text-muted-foreground mb-8">
            {error.startsWith("404") 
              ? "This short link doesn't exist or has been deleted" 
              : error}
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90 transition-colors"
          >
            Go to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin h-16 w-16 border-4 border-primary border-t-transparent rounded-full mx-auto mb-6"></div>
        <p className="text-xl text-muted-foreground">Redirecting...</p>
      </div>
    </div>
  );
};

export default Redirect;