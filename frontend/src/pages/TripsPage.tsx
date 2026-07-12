import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Send, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable } from "@/components/common/DataTable";
import { Modal } from "@/components/common/Modal";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Trip } from "@/types/transit";
import { apiErrorMessage } from "@/utils/apiError";

const schema = z.object({
  source: z.string().min(2),
  destination: z.string().min(2),
  vehicleId: z.string().min(1),
  driverId: z.string().min(1),
  cargoWeight: z.coerce.number().positive(),
  plannedDistance: z.coerce.number().positive(),
  estimatedRevenue: z.coerce.number().nonnegative(),
});

type FormValues = z.infer<typeof schema>;

const completeSchema = z.object({
  actualDistance: z.coerce.number().positive(),
  finalOdometer: z.coerce.number().positive(),
  fuelConsumed: z.coerce.number().nonnegative(),
});

type CompleteFormValues = z.infer<typeof completeSchema>;

export function TripsPage() {
  const queryClient = useQueryClient();
  const [completeTrip, setCompleteTrip] = useState<Trip | null>(null);
  const [tripStatus, setTripStatus] = useState("ALL");
  const trips = useQuery({ queryKey: ["trips"], queryFn: dataService.trips });
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: dataService.vehicles });
  const drivers = useQuery({ queryKey: ["drivers"], queryFn: dataService.drivers });
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { source: "", destination: "", vehicleId: "", driverId: "", cargoWeight: 0, plannedDistance: 0, estimatedRevenue: 0 },
  });
  const completeForm = useForm<CompleteFormValues>({
    resolver: zodResolver(completeSchema),
    defaultValues: { actualDistance: 0, finalOdometer: 0, fuelConsumed: 0 },
  });

  const selectedVehicle = vehicles.data?.find((vehicle) => String(vehicle.id) === form.watch("vehicleId"));
  const displayedTrips = useMemo(() => (trips.data ?? []).filter((trip) => tripStatus === "ALL" || trip.tripStatus === tripStatus), [trips.data, tripStatus]);
  const cargo = Number(form.watch("cargoWeight") || 0);
  const overloaded = selectedVehicle ? cargo > selectedVehicle.capacity : false;
  const refreshOps = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["trips"] }),
      queryClient.invalidateQueries({ queryKey: ["vehicles"] }),
      queryClient.invalidateQueries({ queryKey: ["drivers"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
  };
  const createTrip = useMutation({
    mutationFn: dataService.createTrip,
    onSuccess: async () => {
      toast.success("Trip draft saved to database");
      form.reset();
      await refreshOps();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Trip creation failed")),
  });
  const dispatchTrip = useMutation({
    mutationFn: dataService.dispatchTrip,
    onSuccess: async () => {
      toast.success("Trip dispatched. Vehicle and driver moved to On Trip.");
      await refreshOps();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Dispatch failed")),
  });
  const cancelTrip = useMutation({
    mutationFn: dataService.cancelTrip,
    onSuccess: async () => {
      toast.success("Trip cancelled. Resources restored when required.");
      await refreshOps();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Cancel failed")),
  });
  const completeTripMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CompleteFormValues }) => dataService.completeTrip(id, payload),
    onSuccess: async () => {
      toast.success("Trip completed. Vehicle and driver are Available.");
      setCompleteTrip(null);
      completeForm.reset();
      await refreshOps();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Completion failed")),
  });

  const submit = (values: FormValues) => {
    if (overloaded) {
      toast.error("Cargo exceeds selected vehicle capacity.");
      return;
    }
    createTrip.mutate({
      source: values.source,
      destination: values.destination,
      vehicleId: Number(values.vehicleId),
      driverId: Number(values.driverId),
      cargoWeight: values.cargoWeight,
      plannedDistance: values.plannedDistance,
      estimatedRevenue: values.estimatedRevenue,
    });
  };

  return (
    <>
      <PageHeader title="Trip Dispatcher">
        <Select className="w-40" value={tripStatus} onChange={(event) => setTripStatus(event.target.value)}><option value="ALL">Trip Status: All</option><option value="DRAFT">Draft</option><option value="DISPATCHED">Dispatched</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></Select>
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
              <Input type="number" placeholder="Estimated Revenue" {...form.register("estimatedRevenue")} />
              {overloaded && (
                <div className="rounded-erp border border-app-danger bg-red-50 p-3 text-xs font-medium text-app-danger">
                  Vehicle capacity {selectedVehicle?.capacity} kg. Cargo weight {cargo} kg. Dispatch blocked by backend rule.
                </div>
              )}
              <div className="flex gap-2">
                <Button disabled={overloaded || createTrip.isPending} type="submit"><Send className="h-4 w-4" /> Create Draft</Button>
                <Button type="button" variant="secondary" onClick={() => form.reset()}><XCircle className="h-4 w-4" /> Clear</Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Live Board</CardTitle></CardHeader>
          <CardContent>
            {trips.isLoading ? <SkeletonBlock /> : (
              <DataTable<Trip>
                data={displayedTrips}
                columns={[
                  { key: "trip", header: "Trip", render: (row) => <div><p className="font-medium">{row.tripNumber}</p><p className="text-xs text-app-muted">{row.source} to {row.destination}</p></div> },
                  { key: "vehicle", header: "Vehicle / Driver", render: (row) => <div><p>{row.vehicleName}</p><p className="text-xs text-app-muted">{row.driverName}</p></div> },
                  { key: "cargo", header: "Cargo", render: (row) => `${row.cargoWeight} kg` },
                  { key: "distance", header: "Distance", render: (row) => `${row.actualDistance ?? row.plannedDistance} km` },
                  { key: "status", header: "Status", render: (row) => <StatusBadge value={row.tripStatus} /> },
                  {
                    key: "actions",
                    header: "Actions",
                    render: (row) => (
                      <div className="flex flex-wrap gap-2">
                        {row.tripStatus === "DRAFT" && <Button size="sm" onClick={() => dispatchTrip.mutate(row.id)}>Dispatch</Button>}
                        {row.tripStatus === "DISPATCHED" && <Button size="sm" onClick={() => setCompleteTrip(row)}><CheckCircle2 className="h-4 w-4" /> Complete</Button>}
                        {(row.tripStatus === "DRAFT" || row.tripStatus === "DISPATCHED") && <Button size="sm" variant="secondary" onClick={() => cancelTrip.mutate(row.id)}>Cancel</Button>}
                      </div>
                    ),
                  },
                ]}
              />
            )}
          </CardContent>
        </Card>
      </section>
      <Modal open={Boolean(completeTrip)} title={`Complete ${completeTrip?.tripNumber ?? "Trip"}`} onClose={() => setCompleteTrip(null)}>
        <form
          className="grid gap-3 md:grid-cols-3"
          onSubmit={completeForm.handleSubmit((values) => {
            if (completeTrip) {
              completeTripMutation.mutate({ id: completeTrip.id, payload: values });
            }
          })}
        >
          <Input type="number" placeholder="Actual Distance" {...completeForm.register("actualDistance")} />
          <Input type="number" placeholder="Final Odometer" {...completeForm.register("finalOdometer")} />
          <Input type="number" placeholder="Fuel Consumed" {...completeForm.register("fuelConsumed")} />
          <div className="flex justify-end gap-2 md:col-span-3">
            <Button type="button" variant="secondary" onClick={() => setCompleteTrip(null)}>Cancel</Button>
            <Button type="submit" disabled={completeTripMutation.isPending}>Complete Trip</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
