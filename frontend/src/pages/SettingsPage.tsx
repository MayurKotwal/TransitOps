import { useQuery } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { DataTable } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { dataService } from "@/services/dataService";
import type { RolePermission } from "@/types/transit";

function Check({ value }: { value: boolean }) {
  return <span className={value ? "font-bold text-app-success" : "text-app-muted"}>{value ? "✓" : "-"}</span>;
}

export function SettingsPage() {
  const { data = [] } = useQuery({ queryKey: ["permissions"], queryFn: dataService.permissions });
  return (
    <>
      <PageHeader title="Settings & RBAC" />
      <section className="grid gap-4 p-4 xl:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader><CardTitle>General</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Input defaultValue="Guwahati Depot 63W" />
            <Input defaultValue="East (IN)" />
            <Input defaultValue="Kilometers" />
            <Button><Save className="h-4 w-4" /> Save changes</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Role-Based Access</CardTitle></CardHeader>
          <CardContent>
            <DataTable<RolePermission>
              data={data}
              columns={[
                { key: "role", header: "Role", render: (row) => row.roleName },
                { key: "module", header: "Module", render: (row) => row.moduleKey.replace("_", " ") },
                { key: "view", header: "View", render: (row) => <Check value={row.canView} /> },
                { key: "create", header: "Create", render: (row) => <Check value={row.canCreate} /> },
                { key: "update", header: "Update", render: (row) => <Check value={row.canUpdate} /> },
                { key: "export", header: "Export", render: (row) => <Check value={row.canExport} /> },
              ]}
            />
          </CardContent>
        </Card>
      </section>
    </>
  );
}
