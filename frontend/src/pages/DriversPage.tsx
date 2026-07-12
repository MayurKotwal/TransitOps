import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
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
import type { Driver } from "@/types/transit";
import { apiErrorMessage } from "@/utils/apiError";

const driverSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().min(6, "Enter a valid contact number"),
  licenseNumber: z.string().trim().min(2, "License number is required"),
  licenseCategory: z.string().trim().min(1, "License category is required"),
  licenseExpiry: z.string().min(1, "License expiry is required"),
  address: z.string().trim().min(2, "Address is required"),
  emergencyContact: z.string().trim().min(6, "Enter a valid emergency contact"),
  safetyScore: z.coerce.number().min(0).max(100),
  experience: z.coerce.number().min(0),
  joiningDate: z.string().min(1, "Joining date is required"),
  driverStatus: z.enum(["AVAILABLE", "ON_TRIP", "OFF_DUTY", "SUSPENDED"]),
  profilePhotoUrl: z.string().trim().optional(),
});

type DriverFormValues = z.infer<typeof driverSchema>;

const emptyDriver: DriverFormValues = {
  name: "", email: "", phone: "", licenseNumber: "", licenseCategory: "LMV", licenseExpiry: "", address: "",
  emergencyContact: "", safetyScore: 80, experience: 0, joiningDate: new Date().toISOString().slice(0, 10),
  driverStatus: "AVAILABLE", profilePhotoUrl: "",
};

function driverValues(driver: Driver): DriverFormValues {
  return { ...driver, profilePhotoUrl: driver.profilePhotoUrl ?? "" };
}

export function DriversPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [viewingDriver, setViewingDriver] = useState<Driver | null>(null);
  const queryClient = useQueryClient();
  const { data = [], isLoading, isError } = useQuery({ queryKey: ["drivers"], queryFn: dataService.drivers });
  const form = useForm<DriverFormValues>({ resolver: zodResolver(driverSchema), defaultValues: emptyDriver });
  const refreshDrivers = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["drivers"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
  };
  const closeEditor = () => {
    setEditingDriver(null);
    setEditorOpen(false);
    form.reset(emptyDriver);
  };
  const saveDriver = useMutation({
    mutationFn: (values: DriverFormValues) => editingDriver
      ? dataService.updateDriver(editingDriver.id, values)
      : dataService.createDriver(values),
    onSuccess: async () => {
      toast.success(editingDriver ? "Driver updated" : "Driver saved to database");
      closeEditor();
      await refreshDrivers();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Driver save failed")),
  });
  const deleteDriver = useMutation({
    mutationFn: dataService.deleteDriver,
    onSuccess: async () => {
      toast.success("Driver deleted");
      await refreshDrivers();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Driver deletion failed")),
  });
  const rows = useMemo(() => data.filter((driver) =>
    (status === "ALL" || driver.driverStatus === status) &&
    [driver.name, driver.email, driver.licenseNumber, driver.phone].join(" ").toLowerCase().includes(query.toLowerCase()),
  ), [data, query, status]);
  const openCreate = () => {
    form.reset(emptyDriver);
    setEditingDriver(null);
    setEditorOpen(true);
  };
  const openEdit = (driver: Driver) => {
    form.reset(driverValues(driver));
    setEditingDriver(driver);
    setEditorOpen(true);
  };
  const isCreate = editingDriver === null;

  return (
    <>
      <PageHeader title="Drivers & Safety Profiles">
        <Input className="w-56" placeholder="Search..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select className="w-40" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="ALL">Driver Status: All</option><option value="AVAILABLE">Available</option><option value="ON_TRIP">On Trip</option><option value="OFF_DUTY">Off Duty</option><option value="SUSPENDED">Suspended</option>
        </Select>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Driver</Button>
      </PageHeader>
      <section className="space-y-3 p-4">
        {isLoading ? <SkeletonBlock /> : isError ? <p className="text-sm text-app-danger">Drivers could not be loaded. Please refresh and try again.</p> : (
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
              { key: "actions", header: "Actions", render: (row) => <div className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => setViewingDriver(row)} aria-label={`View ${row.name}`}><Eye className="h-4 w-4" /></Button><Button size="sm" variant="secondary" disabled={row.driverStatus === "ON_TRIP"} onClick={() => openEdit(row)} aria-label={`Edit ${row.name}`}><Pencil className="h-4 w-4" /></Button><Button size="sm" variant="secondary" disabled={row.driverStatus === "ON_TRIP" || deleteDriver.isPending} onClick={() => deleteDriver.mutate(row.id)} aria-label={`Delete ${row.name}`}><Trash2 className="h-4 w-4" /></Button></div> },
            ]}
          />
        )}
        <p className="text-xs font-medium text-app-danger">Rule: expired license or suspended drivers are blocked from trip assignment.</p>
      </section>
      <Modal open={editorOpen} title={isCreate ? "Add Driver" : "Edit Driver"} onClose={closeEditor}>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={form.handleSubmit((values) => saveDriver.mutate(values))}>
          <FormField label="Driver name" hint="Full legal name"><Input placeholder="e.g. Rahul Kumar" {...form.register("name")} /></FormField><FormField label="Email" hint="Work email address"><Input type="email" placeholder="name@company.com" {...form.register("email")} /></FormField>
          <FormField label="Phone" hint="Primary contact number"><Input placeholder="e.g. +91 98765 43210" {...form.register("phone")} /></FormField><FormField label="License number" hint="Unique government ID"><Input placeholder="e.g. DL-1420110012345" {...form.register("licenseNumber")} /></FormField>
          <FormField label="License category"><Input placeholder="e.g. LMV or HMV" {...form.register("licenseCategory")} /></FormField><FormField label="License expiry"><Input type="date" {...form.register("licenseExpiry")} /></FormField>
          <FormField label="Emergency contact"><Input placeholder="Name or phone number" {...form.register("emergencyContact")} /></FormField><FormField label="Safety score" hint="0 to 100"><Input type="number" placeholder="e.g. 85" {...form.register("safetyScore")} /></FormField>
          <FormField label="Experience" hint="Years"><Input type="number" placeholder="e.g. 5" {...form.register("experience")} /></FormField><FormField label="Joining date"><Input type="date" {...form.register("joiningDate")} /></FormField>
          <FormField label="Operational status"><Select {...form.register("driverStatus")} disabled={!isCreate && editingDriver?.driverStatus === "ON_TRIP"}><option value="AVAILABLE">Available</option><option value="ON_TRIP" disabled>On Trip</option><option value="OFF_DUTY">Off Duty</option><option value="SUSPENDED">Suspended</option></Select></FormField>
          <FormField label="Profile photo URL" hint="Optional"><Input placeholder="https://..." {...form.register("profilePhotoUrl")} /></FormField><FormField className="md:col-span-2" label="Address" hint="Current residential address"><Input placeholder="Street, city, state and postal code" {...form.register("address")} /></FormField>
          {Object.keys(form.formState.errors).length > 0 && <p className="md:col-span-2 text-sm text-app-danger">Please correct the invalid driver details before saving.</p>}
          <div className="flex justify-end gap-2 md:col-span-2"><Button type="button" variant="secondary" onClick={closeEditor}>Cancel</Button><Button type="submit" disabled={saveDriver.isPending}>{isCreate ? "Save Driver" : "Update Driver"}</Button></div>
        </form>
      </Modal>
      <Modal open={Boolean(viewingDriver)} title="Driver Details" onClose={() => setViewingDriver(null)}>
        {viewingDriver && <dl className="grid gap-x-6 gap-y-3 text-sm md:grid-cols-2">{[
          ["Name", viewingDriver.name], ["Email", viewingDriver.email], ["Phone", viewingDriver.phone], ["License Number", viewingDriver.licenseNumber], ["License Category", viewingDriver.licenseCategory], ["License Expiry", viewingDriver.licenseExpiry], ["Safety Score", `${viewingDriver.safetyScore}%`], ["Experience", `${viewingDriver.experience} years`], ["Joining Date", viewingDriver.joiningDate], ["Emergency Contact", viewingDriver.emergencyContact], ["Status", viewingDriver.driverStatus], ["Address", viewingDriver.address],
        ].map(([label, value]) => <div key={label}><dt className="text-app-muted">{label}</dt><dd className="font-medium">{value}</dd></div>)}</dl>}
      </Modal>
    </>
  );
}
