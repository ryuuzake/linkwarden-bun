import { createFileRoute } from "@tanstack/react-router";
import { UserMenu } from "@/components/UserMenu";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
});

export function Dashboard() {
  return (
    <div className="min-h-screen p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <UserMenu />
      </div>
      <p className="text-muted-foreground">
        Welcome to LinkSaver! Your bookmark management starts here.
      </p>
    </div>
  );
}
