import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { DataTable } from "@/components/common/DataTable";
import { FormField } from "@/components/common/FormField";
import { Modal } from "@/components/common/Modal";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Vehicle } from "@/types/transit";
import { apiErrorMessage } from "@/utils/apiError";

const vehicleSchema = z.object({
  registrationNumber: z.string().min(2),
  vehicleName: z.string().min(2),
  model: z.string().min(1),
  manufacturer: z.string().min(1),
  vehicleType: z.enum(["VAN", "TRUCK", "MINI_TRUCK", "BUS"]),
  fuelType: z.enum(["DIESEL", "PETROL", "CNG", "ELECTRIC"]),
  capacity: z.coerce.number().positive(),
  acquisitionCost: z.coerce.number().nonnegative(),
  currentOdometer: z.coerce.number().nonnegative(),
  purchaseDate: z.string().min(1),
  insuranceExpiry: z.string().min(1),
  fitnessExpiry: z.string().min(1),
  registrationExpiry: z.string().min(1),
  vehicleStatus: z.enum(["AVAILABLE", "ON_TRIP", "IN_SHOP", "RETIRED"]),
  imageUrl: z.string().optional(),
});

type VehicleFormValues = z.infer<typeof vehicleSchema>;

export function VehiclesPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["vehicles"], queryFn: dataService.vehicles });
  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      registrationNumber: "",
      vehicleName: "",
      model: "",
      manufacturer: "",
      vehicleType: "VAN",
      fuelType: "DIESEL",
      capacity: 500,
      acquisitionCost: 0,
      currentOdometer: 0,
      purchaseDate: new Date().toISOString().slice(0, 10),
      insuranceExpiry: "",
      fitnessExpiry: "",
      registrationExpiry: "",
      vehicleStatus: "AVAILABLE",
      imageUrl: "",
    },
  });
  const createVehicle = useMutation({
    mutationFn: dataService.createVehicle,
    onSuccess: async () => {
      toast.success("Vehicle saved to database");
      setOpen(false);
      form.reset();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["vehicles"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Vehicle save failed")),
  });
  const rows = useMemo(() => data.filter((vehicle) =>
    (status === "ALL" || vehicle.vehicleStatus === status) &&
    (type === "ALL" || vehicle.vehicleType === type) &&
    [vehicle.registrationNumber, vehicle.vehicleName, vehicle.model].join(" ").toLowerCase().includes(query.toLowerCase()),
  ), [data, query, status, type]);

  return (
    <>
      <PageHeader title="Vehicle Registry">
        <Input className="w-56" placeholder="Search reg. no..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select className="w-36" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="ALL">Type: All</option><option value="VAN">Van</option><option value="TRUCK">Truck</option><option value="MINI_TRUCK">Mini Truck</option><option value="BUS">Bus</option>
        </Select>
        <Select className="w-40" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="ALL">Status: All</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="IN_SHOP">In Shop</option>
          <option value="RETIRED">Retired</option>
        </Select>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add Vehicle</Button>
      </PageHeader>
      <section className="space-y-3 p-4">
        {isLoading ? <SkeletonBlock /> : (
          <DataTable<Vehicle>
            data={rows}
            columns={[
              { key: "registration", header: "Reg. No.", render: (row) => row.registrationNumber },
              { key: "name", header: "Name / Model", render: (row) => <div><p className="font-medium">{row.vehicleName}</p><p className="text-xs text-app-muted">{row.model}</p></div> },
              { key: "type", header: "Type", render: (row) => row.vehicleType.replace("_", " ") },
              { key: "capacity", header: "Capacity", render: (row) => `${row.capacity.toLocaleString()} kg` },
              { key: "odometer", header: "Odometer", render: (row) => row.currentOdometer.toLocaleString() },
              { key: "cost", header: "Acq. Cost", render: (row) => `₹${row.acquisitionCost.toLocaleString()}` },
              { key: "status", header: "Status", render: (row) => <StatusBadge value={row.vehicleStatus} /> },
            ]}
          />
        )}
        <p className="text-xs font-medium text-app-danger">Rule: registration number must be unique. Retired or in-shop vehicles are hidden from trip dispatch.</p>
      </section>
      <Modal open={open} title="Add Vehicle" onClose={() => setOpen(false)}>
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={form.handleSubmit((values) => createVehicle.mutate(values))}
        >
          <FormField label="Registration number" hint="Unique vehicle registration"><Input placeholder="e.g. MH-12-AB-1234" {...form.register("registrationNumber")} /></FormField>
          <FormField label="Vehicle name" hint="Internal fleet name"><Input placeholder="e.g. Pune Delivery Van" {...form.register("vehicleName")} /></FormField>
          <FormField label="Model"><Input placeholder="e.g. Ace Gold" {...form.register("model")} /></FormField>
          <FormField label="Manufacturer"><Input placeholder="e.g. Tata Motors" {...form.register("manufacturer")} /></FormField>
          <FormField label="Vehicle type"><Select {...form.register("vehicleType")}>
            <option value="VAN">Van</option>
            <option value="TRUCK">Truck</option>
            <option value="MINI_TRUCK">Mini Truck</option>
            <option value="BUS">Bus</option>
          </Select></FormField>
          <FormField label="Fuel type"><Select {...form.register("fuelType")}>
            <option value="DIESEL">Diesel</option>
            <option value="PETROL">Petrol</option>
            <option value="CNG">CNG</option>
            <option value="ELECTRIC">Electric</option>
          </Select></FormField>
          <FormField label="Capacity" hint="Kilograms"><Input type="number" placeholder="e.g. 1500" {...form.register("capacity")} /></FormField>
          <FormField label="Acquisition cost" hint="₹"><Input type="number" placeholder="e.g. 850000" {...form.register("acquisitionCost")} /></FormField>
          <FormField label="Current odometer" hint="Kilometres"><Input type="number" placeholder="e.g. 25000" {...form.register("currentOdometer")} /></FormField>
          <FormField label="Purchase date"><Input type="date" {...form.register("purchaseDate")} /></FormField>
          <FormField label="Insurance expiry"><Input type="date" {...form.register("insuranceExpiry")} /></FormField>
          <FormField label="Fitness expiry"><Input type="date" {...form.register("fitnessExpiry")} /></FormField>
          <FormField label="Registration expiry"><Input type="date" {...form.register("registrationExpiry")} /></FormField>
          <FormField label="Operational status"><Select {...form.register("vehicleStatus")}>
            <option value="AVAILABLE">Available</option>
            <option value="ON_TRIP">On Trip</option>
            <option value="IN_SHOP">In Shop</option>
            <option value="RETIRED">Retired</option>
          </Select></FormField>
          <FormField className="md:col-span-2" label="Image URL" hint="Optional"><Input placeholder="https://..." {...form.register("imageUrl")} /></FormField>
          <div className="flex justify-end gap-2 md:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createVehicle.isPending}>Save Vehicle</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
