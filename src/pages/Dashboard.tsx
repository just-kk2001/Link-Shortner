import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Link2, Copy, Trash2, ExternalLink, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";

interface LinkData {
  id: string;
  code: string;
  url: string;
  clicks: number;
  last_clicked: string | null;
  created_at: string;
}

const Dashboard = () => {
  const [links, setLinks] = useState<LinkData[]>([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const baseUrl = window.location.origin;

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const { data, error } = await supabase
        .from("links")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLinks(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url) {
      toast({
        title: "Error",
        description: "Please enter a URL",
        variant: "destructive",
      });
      return;
    }

    // URL validation
    try {
      new URL(url);
    } catch {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL",
        variant: "destructive",
      });
      return;
    }

    // Custom code validation if provided
    if (customCode && !/^[A-Za-z0-9]{6,8}$/.test(customCode)) {
      toast({
        title: "Invalid Code",
        description: "Code must be 6-8 alphanumeric characters",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      let code = customCode;
      
      if (!code) {
        // Generate random code
        const { data: generatedCode, error: genError } = await supabase
          .rpc("generate_short_code");
        
        if (genError) throw genError;
        code = generatedCode;
      }

      const { data, error } = await supabase
        .from("links")
        .insert({ code, url })
        .select()
        .single();

      if (error) {
        if (error.code === "23505") {
          toast({
            title: "Code Already Exists",
            description: "This code is already taken. Please try another.",
            variant: "destructive",
          });
          return;
        }
        throw error;
      }

      toast({
        title: "Success!",
        description: `Link created: ${baseUrl}/${code}`,
      });

      setUrl("");
      setCustomCode("");
      fetchLinks();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (code: string) => {
    try {
      const { error } = await supabase
        .from("links")
        .delete()
        .eq("code", code);

      if (error) throw error;

      toast({
        title: "Deleted",
        description: "Link has been deleted",
      });

      fetchLinks();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(`${baseUrl}/${code}`);
    toast({
      title: "Copied!",
      description: "Short URL copied to clipboard",
    });
  };

  const filteredLinks = links.filter(
    (link) =>
      link.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Link2 className="h-10 w-10 text-primary" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              TinyLink
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Shorten your URLs and track performance
          </p>
        </div>

        {/* Create Link Form */}
        <Card className="mb-8 shadow-lg border-primary/10">
          <CardHeader>
            <CardTitle>Create Short Link</CardTitle>
            <CardDescription>
              Enter a URL and optionally customize the short code
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateLink} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="url" className="text-sm font-medium">
                  Target URL *
                </label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://example.com/very-long-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={submitting}
                  className="font-mono"
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="code" className="text-sm font-medium">
                  Custom Code (optional)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground whitespace-nowrap">
                    {baseUrl}/
                  </span>
                  <Input
                    id="code"
                    placeholder="MyCode (6-8 characters)"
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value)}
                    disabled={submitting}
                    maxLength={8}
                    className="font-mono"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Leave empty to auto-generate. Must be 6-8 alphanumeric characters.
                </p>
              </div>

              <Button
                type="submit"
                disabled={submitting || !url}
                className="w-full"
              >
                {submitting ? "Creating..." : "Create Short Link"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Links Table */}
        <Card className="shadow-lg border-primary/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your Links</CardTitle>
                <CardDescription>
                  {links.length} link{links.length !== 1 ? "s" : ""} created
                </CardDescription>
              </div>
              <Input
                placeholder="Search by code or URL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-xs"
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading links...
              </div>
            ) : filteredLinks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchQuery ? "No links match your search" : "No links yet. Create your first one!"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Short Code</TableHead>
                      <TableHead>Target URL</TableHead>
                      <TableHead className="text-center">Clicks</TableHead>
                      <TableHead>Last Clicked</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLinks.map((link) => (
                      <TableRow key={link.id}>
                        <TableCell className="font-mono font-medium">
                          <Link
                            to={`/code/${link.code}`}
                            className="text-primary hover:underline flex items-center gap-1"
                          >
                            {link.code}
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </TableCell>
                        <TableCell className="max-w-md truncate font-mono text-sm">
                          {link.url}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-full text-sm font-medium">
                            <BarChart3 className="h-3 w-3" />
                            {link.clicks}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {link.last_clicked
                            ? new Date(link.last_clicked).toLocaleString()
                            : "Never"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard(link.code)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDelete(link.code)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>TinyLink - Simple and fast URL shortener</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;