import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { SkeletonBlock } from "@/components/common/SkeletonBlock";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Vehicle } from "@/types/transit";

export function VehiclesPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const { data = [], isLoading } = useQuery({ queryKey: ["vehicles"], queryFn: dataService.vehicles });
  const rows = useMemo(() => data.filter((vehicle) =>
    (status === "ALL" || vehicle.vehicleStatus === status) &&
    [vehicle.registrationNumber, vehicle.vehicleName, vehicle.model].join(" ").toLowerCase().includes(query.toLowerCase()),
  ), [data, query, status]);

  return (
    <>
      <PageHeader title="Vehicle Registry">
        <Input className="w-56" placeholder="Search reg. no..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select className="w-36"><option>Type: All</option><option>Van</option><option>Truck</option></Select>
        <Select className="w-40" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="ALL">Status: All</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="IN_SHOP">In Shop</option>
          <option value="RETIRED">Retired</option>
        </Select>
        <Button><Plus className="h-4 w-4" /> Add Vehicle</Button>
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
    </>
  );
}
