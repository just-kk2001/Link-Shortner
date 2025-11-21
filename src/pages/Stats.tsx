import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Copy, ExternalLink, BarChart3, Calendar, Link2 } from "lucide-react";

interface LinkData {
  id: string;
  code: string;
  url: string;
  clicks: number;
  last_clicked: string | null;
  created_at: string;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const Stats = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [link, setLink] = useState<LinkData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const baseUrl = window.location.origin;
  const shortUrl = `${baseUrl}/${code}`;

  useEffect(() => {
    if (code) {
      fetchLinkStats();
    }
  }, [code]);

  const fetchLinkStats = async () => {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/links-by-code/${code}`, {
        headers: {
          'apikey': SUPABASE_KEY,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          toast({
            title: "Not Found",
            description: "This link does not exist",
            variant: "destructive",
          });
          navigate("/");
          return;
        }
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch link');
      }

      const data = await response.json();
      setLink(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl);
    toast({
      title: "Copied!",
      description: "Short URL copied to clipboard",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading link stats...</p>
        </div>
      </div>
    );
  }

  if (!link) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Link2 className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">Link Statistics</h1>
          </div>
          <p className="text-muted-foreground">
            View detailed stats for your short link
          </p>
        </div>

        {/* Short URL Card */}
        <Card className="mb-6 shadow-lg border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Short URL
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="flex-1 p-4 bg-secondary rounded-lg font-mono text-lg break-all">
                {shortUrl}
              </div>
              <Button onClick={copyToClipboard} size="lg">
                <Copy className="h-5 w-5 mr-2" />
                Copy
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Target URL Card */}
        <Card className="mb-6 shadow-lg border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ExternalLink className="h-5 w-5" />
              Target URL
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-secondary rounded-lg">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-mono break-all flex items-center gap-2"
              >
                {link.url}
                <ExternalLink className="h-4 w-4 flex-shrink-0" />
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {/* Total Clicks */}
          <Card className="shadow-lg border-primary/10">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Total Clicks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">{link.clicks}</div>
            </CardContent>
          </Card>

          {/* Last Clicked */}
          <Card className="shadow-lg border-primary/10">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Last Clicked
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">
                {link.last_clicked
                  ? new Date(link.last_clicked).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Never"}
              </div>
            </CardContent>
          </Card>

          {/* Created */}
          <Card className="shadow-lg border-primary/10">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Created
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">
                {new Date(link.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Short Code Info */}
        <Card className="shadow-lg border-primary/10">
          <CardHeader>
            <CardTitle>Short Code Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">Code</span>
              <span className="font-mono font-bold text-lg">{link.code}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-muted-foreground">ID</span>
              <span className="font-mono text-sm">{link.id}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-muted-foreground">Status</span>
              <span className="inline-flex items-center gap-2 bg-success/10 text-success px-3 py-1 rounded-full text-sm font-medium">
                Active
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Stats;