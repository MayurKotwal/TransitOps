import { ShieldOff } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-app-background text-app-text">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-app-danger/10">
        <ShieldOff className="h-8 w-8 text-app-danger" />
      </div>
      <h1 className="text-3xl font-bold">403</h1>
      <p className="text-app-muted">You do not have permission to access this page.</p>
      <Button asChild variant="secondary">
        <Link to="/dashboard">Back to Dashboard</Link>
      </Button>
    </div>
  );
}
