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
import type { Driver } from "@/types/transit";

export function DriversPage() {
  const [query, setQuery] = useState("");
  const { data = [], isLoading } = useQuery({ queryKey: ["drivers"], queryFn: dataService.drivers });
  const rows = useMemo(() => data.filter((driver) => [driver.name, driver.licenseNumber, driver.phone].join(" ").toLowerCase().includes(query.toLowerCase())), [data, query]);

  return (
    <>
      <PageHeader title="Drivers & Safety Profiles">
        <Input className="w-56" placeholder="Search..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select className="w-40"><option>Driver Status: All</option><option>Available</option><option>On Trip</option><option>Suspended</option></Select>
        <Button><Plus className="h-4 w-4" /> Add Driver</Button>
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
    </>
  );
}
