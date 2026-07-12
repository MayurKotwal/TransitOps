import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable } from "@/components/common/DataTable";
import { Modal } from "@/components/common/Modal";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Driver } from "@/types/transit";
import { apiErrorMessage } from "@/utils/apiError";

const driverSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  licenseNumber: z.string().min(2),
  licenseCategory: z.string().min(1),
  licenseExpiry: z.string().min(1),
  address: z.string().min(2),
  emergencyContact: z.string().min(6),
  safetyScore: z.coerce.number().min(0).max(100),
  experience: z.coerce.number().min(0),
  joiningDate: z.string().min(1),
  driverStatus: z.enum(["AVAILABLE", "ON_TRIP", "OFF_DUTY", "SUSPENDED"]),
  profilePhotoUrl: z.string().optional(),
});

type DriverFormValues = z.infer<typeof driverSchema>;

export function DriversPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["drivers"], queryFn: dataService.drivers });
  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      licenseNumber: "",
      licenseCategory: "LMV",
      licenseExpiry: "",
      address: "",
      emergencyContact: "",
      safetyScore: 80,
      experience: 0,
      joiningDate: new Date().toISOString().slice(0, 10),
      driverStatus: "AVAILABLE",
      profilePhotoUrl: "",
    },
  });
  const createDriver = useMutation({
    mutationFn: dataService.createDriver,
    onSuccess: async () => {
      toast.success("Driver saved to database");
      setOpen(false);
      form.reset();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["drivers"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Driver save failed")),
  });
  const rows = useMemo(() => data.filter((driver) =>
    (status === "ALL" || driver.driverStatus === status) &&
    [driver.name, driver.licenseNumber, driver.phone].join(" ").toLowerCase().includes(query.toLowerCase()),
  ), [data, query, status]);

  return (
    <>
      <PageHeader title="Drivers & Safety Profiles">
        <Input className="w-56" placeholder="Search..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select className="w-40" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="ALL">Driver Status: All</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="OFF_DUTY">Off Duty</option>
          <option value="SUSPENDED">Suspended</option>
        </Select>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add Driver</Button>
      </PageHeader>
      <section className="space-y-3 p-4">
        {isLoading ? <SkeletonBlock /> : (
          <DataTable<Driver>
            data={rows}
            columns={[
              { key: "driver", header: "Driver", render: (row) => <div><p className="font-medium">{row.name}</p><p className="text-xs text-app-muted">{row.email}</p></div> },
              { key: "license", header: "License No.", render: (row) => row.licenseNumber },
              { key: "category", header: "Category", render: (row) => row.licenseCategory },
              { key: "expiry", header: "Expiry", render: (row) => row.licenseExpiry },
              { key: "contact", header: "Contact", render: (row) => row.phone },
              { key: "score", header: "Safety Score", render: (row) => `${row.safetyScore}%` },
              { key: "status", header: "Status", render: (row) => <StatusBadge value={row.driverStatus} /> },
            ]}
          />
        )}
        <p className="text-xs font-medium text-app-danger">Rule: expired license or suspended drivers are blocked from trip assignment.</p>
      </section>
      <Modal open={open} title="Add Driver" onClose={() => setOpen(false)}>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={form.handleSubmit((values) => createDriver.mutate(values))}>
          <Input placeholder="Name" {...form.register("name")} />
          <Input type="email" placeholder="Email" {...form.register("email")} />
          <Input placeholder="Phone" {...form.register("phone")} />
          <Input placeholder="License Number" {...form.register("licenseNumber")} />
          <Input placeholder="License Category" {...form.register("licenseCategory")} />
          <label className="space-y-1 text-sm text-app-muted">License Expiry<Input type="date" {...form.register("licenseExpiry")} /></label>
          <Input placeholder="Emergency Contact" {...form.register("emergencyContact")} />
          <Input type="number" placeholder="Safety Score" {...form.register("safetyScore")} />
          <Input type="number" placeholder="Experience" {...form.register("experience")} />
          <label className="space-y-1 text-sm text-app-muted">Joining Date<Input type="date" {...form.register("joiningDate")} /></label>
          <Select {...form.register("driverStatus")}>
            <option value="AVAILABLE">Available</option>
            <option value="ON_TRIP">On Trip</option>
            <option value="OFF_DUTY">Off Duty</option>
            <option value="SUSPENDED">Suspended</option>
          </Select>
          <Input placeholder="Profile Photo URL" {...form.register("profilePhotoUrl")} />
          <Input className="md:col-span-2" placeholder="Address" {...form.register("address")} />
          <div className="flex justify-end gap-2 md:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createDriver.isPending}>Save Driver</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
