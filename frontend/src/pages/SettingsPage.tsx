import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DataTable } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dataService } from "@/services/dataService";
import type { RolePermission } from "@/types/transit";
import { apiErrorMessage } from "@/utils/apiError";

function PermissionToggle({ row, field, onToggle }: { row: RolePermission; field: keyof Pick<RolePermission, "canView" | "canCreate" | "canUpdate" | "canDelete" | "canExport">; onToggle: (row: RolePermission, field: keyof Pick<RolePermission, "canView" | "canCreate" | "canUpdate" | "canDelete" | "canExport">) => void }) {
  return (
    <input
      type="checkbox"
      className="h-4 w-4 accent-primary"
      checked={row[field]}
      onChange={() => onToggle(row, field)}
      aria-label={`${row.roleName} ${field}`}
    />
  );
}

export function SettingsPage() {
  const queryClient = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["permissions"], queryFn: dataService.permissions });
  const updatePermission = useMutation({
    mutationFn: dataService.updatePermission,
    onSuccess: async () => {
      toast.success("Permission updated");
      await queryClient.invalidateQueries({ queryKey: ["permissions"] });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Permission update failed")),
  });
  const toggle = (row: RolePermission, field: keyof Pick<RolePermission, "canView" | "canCreate" | "canUpdate" | "canDelete" | "canExport">) => {
    updatePermission.mutate({
      roleId: row.roleId,
      moduleKey: row.moduleKey,
      canView: field === "canView" ? !row.canView : row.canView,
      canCreate: field === "canCreate" ? !row.canCreate : row.canCreate,
      canUpdate: field === "canUpdate" ? !row.canUpdate : row.canUpdate,
      canDelete: field === "canDelete" ? !row.canDelete : row.canDelete,
      canExport: field === "canExport" ? !row.canExport : row.canExport,
    });
  };

  return (
    <>
      <PageHeader title="Settings & RBAC" />
      <section className="p-4">
        <Card>
          <CardHeader><CardTitle>Role-Based Access</CardTitle></CardHeader>
          <CardContent>
            <DataTable<RolePermission>
              data={data}
              columns={[
                { key: "role", header: "Role", render: (row) => row.roleName },
                { key: "module", header: "Module", render: (row) => row.moduleKey.replace("_", " ") },
                { key: "view", header: "View", render: (row) => <PermissionToggle row={row} field="canView" onToggle={toggle} /> },
                { key: "create", header: "Create", render: (row) => <PermissionToggle row={row} field="canCreate" onToggle={toggle} /> },
                { key: "update", header: "Update", render: (row) => <PermissionToggle row={row} field="canUpdate" onToggle={toggle} /> },
                { key: "delete", header: "Delete", render: (row) => <PermissionToggle row={row} field="canDelete" onToggle={toggle} /> },
                { key: "export", header: "Export", render: (row) => <PermissionToggle row={row} field="canExport" onToggle={toggle} /> },
              ]}
            />
          </CardContent>
        </Card>
      </section>
    </>
  );
}
