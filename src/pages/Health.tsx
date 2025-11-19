import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Activity } from "lucide-react";

const Health = () => {
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      setUptime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-lg border-success/10">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="h-16 w-16 text-success" />
          </div>
          <CardTitle className="text-3xl">System Health</CardTitle>
          <CardDescription>TinyLink is operational</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Status */}
          <div className="flex items-center justify-between p-4 bg-success/10 rounded-lg">
            <div className="flex items-center gap-3">
              <Activity className="h-6 w-6 text-success" />
              <div>
                <div className="font-medium">Status</div>
                <div className="text-sm text-muted-foreground">All systems operational</div>
              </div>
            </div>
            <span className="text-2xl font-bold text-success">OK</span>
          </div>

          {/* Version */}
          <div className="flex justify-between items-center p-4 bg-secondary rounded-lg">
            <span className="text-muted-foreground">Version</span>
            <span className="font-mono font-bold">1.0</span>
          </div>

          {/* Uptime */}
          <div className="flex justify-between items-center p-4 bg-secondary rounded-lg">
            <span className="text-muted-foreground">Session Uptime</span>
            <span className="font-mono font-bold">{formatUptime(uptime)}</span>
          </div>

          {/* JSON Response */}
          <div className="p-4 bg-card border rounded-lg">
            <div className="text-sm text-muted-foreground mb-2">API Response:</div>
            <pre className="font-mono text-sm bg-secondary p-3 rounded overflow-x-auto">
              {JSON.stringify({ ok: true, version: "1.0" }, null, 2)}
            </pre>
          </div>

          {/* Back Link */}
          <div className="text-center pt-4">
            <a
              href="/"
              className="text-primary hover:underline font-medium"
            >
              ← Back to Dashboard
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Health;