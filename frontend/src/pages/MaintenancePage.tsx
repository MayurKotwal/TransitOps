import { useQuery } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { DataTable } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Maintenance } from "@/types/transit";

export function MaintenancePage() {
  const { data = [], isLoading } = useQuery({ queryKey: ["maintenance"], queryFn: dataService.maintenance });
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: dataService.vehicles });

  return (
    <>
      <PageHeader title="Maintenance" />
      <section className="grid gap-4 p-4 xl:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader><CardTitle>Log Service Record</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Select>
              {vehicles.data?.map((vehicle) => <option key={vehicle.id}>{vehicle.vehicleName}</option>)}
            </Select>
            <Input placeholder="Service Type" defaultValue="Oil Change" />
            <Input placeholder="Cost" defaultValue="2500" />
            <Input type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
            <Select><option>Active</option><option>Completed</option></Select>
            <Button className="w-full"><Save className="h-4 w-4" /> Save</Button>
            <div className="space-y-2 text-xs">
              <p className="text-app-success">Available → In Shop</p>
              <p className="text-app-warning">In Shop → Available</p>
              <p className="font-medium text-app-danger">After in-shop vehicles are hidden from dispatch pool.</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Service Log</CardTitle></CardHeader>
          <CardContent>
            {isLoading ? <SkeletonBlock /> : (
              <DataTable<Maintenance>
                data={data}
                columns={[
                  { key: "vehicle", header: "Vehicle", render: (row) => row.vehicleName },
                  { key: "service", header: "Service", render: (row) => row.description },
                  { key: "cost", header: "Cost", render: (row) => `₹${row.cost.toLocaleString()}` },
                  { key: "date", header: "Scheduled", render: (row) => row.scheduledDate },
                  { key: "status", header: "Status", render: (row) => <StatusBadge value={row.maintenanceStatus} /> },
                ]}
              />
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}
