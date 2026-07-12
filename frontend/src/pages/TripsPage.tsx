import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Send, XCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Trip } from "@/types/transit";

const schema = z.object({
  source: z.string().min(2),
  destination: z.string().min(2),
  vehicleId: z.string().min(1),
  driverId: z.string().min(1),
  cargoWeight: z.coerce.number().positive(),
  plannedDistance: z.coerce.number().positive(),
});

type FormValues = z.infer<typeof schema>;

export function TripsPage() {
  const trips = useQuery({ queryKey: ["trips"], queryFn: dataService.trips });
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: dataService.vehicles });
  const drivers = useQuery({ queryKey: ["drivers"], queryFn: dataService.drivers });
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { source: "Guwahati Depot", destination: "Bombay Hub", vehicleId: "1", driverId: "1", cargoWeight: 450, plannedDistance: 75 },
  });

  const selectedVehicle = vehicles.data?.find((vehicle) => String(vehicle.id) === form.watch("vehicleId"));
  const cargo = Number(form.watch("cargoWeight") || 0);
  const overloaded = selectedVehicle ? cargo > selectedVehicle.capacity : false;

  const submit = (values: FormValues) => {
    if (overloaded) {
      toast.error("Cargo exceeds selected vehicle capacity.");
      return;
    }
    toast.success(`Draft ready for dispatch: ${values.source} to ${values.destination}`);
  };

  return (
    <>
      <PageHeader title="Trip Dispatcher">
        <Select className="w-40"><option>Trip Status: All</option><option>Draft</option><option>Dispatched</option></Select>
      </PageHeader>
      <section className="grid gap-4 p-4 xl:grid-cols-[380px_1fr]">
        <Card>
          <CardHeader><CardTitle>Create Trip</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(submit)} className="space-y-3">
              <Input placeholder="Source" {...form.register("source")} />
              <Input placeholder="Destination" {...form.register("destination")} />
              <Select {...form.register("vehicleId")}>
                {vehicles.data?.filter((vehicle) => vehicle.vehicleStatus === "AVAILABLE").map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>{vehicle.vehicleName} - {vehicle.capacity} kg capacity</option>
                ))}
              </Select>
              <Select {...form.register("driverId")}>
                {drivers.data?.filter((driver) => driver.driverStatus === "AVAILABLE" && new Date(driver.licenseExpiry) >= new Date()).map((driver) => (
                  <option key={driver.id} value={driver.id}>{driver.name} - {driver.licenseCategory}</option>
                ))}
              </Select>
              <Input type="number" placeholder="Cargo Weight" {...form.register("cargoWeight")} />
              <Input type="number" placeholder="Planned Distance" {...form.register("plannedDistance")} />
              {overloaded && (
                <div className="rounded-erp border border-app-danger bg-red-50 p-3 text-xs font-medium text-app-danger">
                  Vehicle capacity {selectedVehicle?.capacity} kg. Cargo weight {cargo} kg. Dispatch blocked by backend rule.
                </div>
              )}
              <div className="flex gap-2">
                <Button disabled={overloaded} type="submit"><Send className="h-4 w-4" /> Dispatch Eligible</Button>
                <Button type="button" variant="secondary"><XCircle className="h-4 w-4" /> Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Live Board</CardTitle></CardHeader>
          <CardContent>
            {trips.isLoading ? <SkeletonBlock /> : (
              <DataTable<Trip>
                data={trips.data ?? []}
                columns={[
                  { key: "trip", header: "Trip", render: (row) => <div><p className="font-medium">{row.tripNumber}</p><p className="text-xs text-app-muted">{row.source} to {row.destination}</p></div> },
                  { key: "vehicle", header: "Vehicle / Driver", render: (row) => <div><p>{row.vehicleName}</p><p className="text-xs text-app-muted">{row.driverName}</p></div> },
                  { key: "cargo", header: "Cargo", render: (row) => `${row.cargoWeight} kg` },
                  { key: "distance", header: "Distance", render: (row) => `${row.actualDistance ?? row.plannedDistance} km` },
                  { key: "status", header: "Status", render: (row) => <StatusBadge value={row.tripStatus} /> },
                ]}
              />
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}
