import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { DataTable } from "@/components/common/DataTable";
import { api, unwrap } from "@/services/api";
import type { ApiResponse } from "@/types/transit";

type UserRow = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  roles: string[];
  enabled: boolean;
};

export function UsersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => unwrap<UserRow[]>(api.get("/api/users") as Promise<{ data: ApiResponse<UserRow[]> }>),
  });

  if (isLoading || !data) {
    return <div className="p-4"><SkeletonBlock lines={6} /></div>;
  }

  return (
    <>
      <PageHeader title="User Management" />
      <section className="p-4">
        <DataTable<UserRow>
          data={data}
          columns={[
            { key: "name", header: "Name", render: (r) => r.fullName },
            { key: "email", header: "Email", render: (r) => r.email },
            { key: "phone", header: "Phone", render: (r) => r.phone ?? "-" },
            { key: "roles", header: "Role", render: (r) => r.roles.join(", ") },
            {
              key: "status", header: "Status", render: (r) => (
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.enabled ? "bg-app-success/10 text-app-success" : "bg-app-danger/10 text-app-danger"}`}>
                  {r.enabled ? "Active" : "Inactive"}
                </span>
              ),
            },
          ]}
        />
      </section>
    </>
  );
}
