import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable } from "@/components/common/DataTable";
import { FormField } from "@/components/common/FormField";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Maintenance } from "@/types/transit";
import { apiErrorMessage } from "@/utils/apiError";

const maintenanceSchema = z.object({
  vehicleId: z.string().min(1),
  maintenanceType: z.enum(["OIL_CHANGE", "ENGINE_REPAIR", "TYRE_REPLACE", "FITNESS_CHECK", "GENERAL_SERVICE"]),
  description: z.string().min(2),
  workshop: z.string().min(2),
  cost: z.coerce.number().nonnegative(),
  maintenanceStatus: z.enum(["OPEN", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
  scheduledDate: z.string().min(1),
});

type MaintenanceFormValues = z.infer<typeof maintenanceSchema>;

export function MaintenancePage() {
  const queryClient = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["maintenance"], queryFn: dataService.maintenance });
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: dataService.vehicles });
  const form = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      vehicleId: "",
      maintenanceType: "OIL_CHANGE",
      description: "",
      workshop: "",
      cost: 0,
      maintenanceStatus: "OPEN",
      scheduledDate: new Date().toISOString().slice(0, 10),
    },
  });
  const refreshOps = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["maintenance"] }),
      queryClient.invalidateQueries({ queryKey: ["vehicles"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
  };
  const createMaintenance = useMutation({
    mutationFn: dataService.createMaintenance,
    onSuccess: async () => {
      toast.success("Maintenance record saved. Vehicle status updated by backend.");
      form.reset();
      await refreshOps();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Maintenance save failed")),
  });
  const closeMaintenance = useMutation({
    mutationFn: dataService.closeMaintenance,
    onSuccess: async () => {
      toast.success("Maintenance closed");
      await refreshOps();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Maintenance close failed")),
  });

  return (
    <>
      <PageHeader title="Maintenance" />
      <section className="grid gap-4 p-4 xl:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader><CardTitle>Log Service Record</CardTitle></CardHeader>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={form.handleSubmit((values) => createMaintenance.mutate({
                ...values,
                vehicleId: Number(values.vehicleId),
              }))}
            >
              <FormField label="Vehicle" hint="Vehicle requiring service"><Select {...form.register("vehicleId")}>
                <option value="">Select vehicle</option>
                {vehicles.data?.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.vehicleName} - {vehicle.vehicleStatus.replace("_", " ")}</option>)}
              </Select></FormField>
              <FormField label="Service type"><Select {...form.register("maintenanceType")}>
                <option value="OIL_CHANGE">Oil Change</option>
                <option value="ENGINE_REPAIR">Engine Repair</option>
                <option value="TYRE_REPLACE">Tyre Replace</option>
                <option value="FITNESS_CHECK">Fitness Check</option>
                <option value="GENERAL_SERVICE">General Service</option>
              </Select></FormField>
              <FormField label="Description" hint="Work to be performed"><Input placeholder="e.g. Replace front brake pads" {...form.register("description")} /></FormField>
              <FormField label="Workshop" hint="Service provider"><Input placeholder="e.g. Metro Fleet Garage" {...form.register("workshop")} /></FormField>
              <FormField label="Estimated cost" hint="₹"><Input type="number" placeholder="e.g. 4500" {...form.register("cost")} /></FormField>
              <FormField label="Scheduled date"><Input type="date" {...form.register("scheduledDate")} /></FormField>
              <FormField label="Maintenance status"><Select {...form.register("maintenanceStatus")}>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </Select></FormField>
              <Button className="w-full" disabled={createMaintenance.isPending}><Save className="h-4 w-4" /> Save</Button>
            </form>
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
                  {
                    key: "actions",
                    header: "Actions",
                    render: (row) => row.maintenanceStatus === "OPEN" || row.maintenanceStatus === "IN_PROGRESS"
                      ? <Button size="sm" onClick={() => closeMaintenance.mutate(row.id)}>Close</Button>
                      : "-",
                  },
                ]}
              />
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}
