import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dataService } from "@/services/dataService";
import type { Expense, FuelLog } from "@/types/transit";

export function FuelExpensePage() {
  const fuel = useQuery({ queryKey: ["fuel"], queryFn: dataService.fuelLogs });
  const expenses = useQuery({ queryKey: ["expenses"], queryFn: dataService.expenses });
  const total = [...(fuel.data ?? []).map((row) => row.fuelCost), ...(expenses.data ?? []).map((row) => row.amount)].reduce((sum, value) => sum + value, 0);

  return (
    <>
      <PageHeader title="Fuel & Expense Management">
        <Button><Plus className="h-4 w-4" /> Log Fuel</Button>
        <Button><Plus className="h-4 w-4" /> Add Expense</Button>
      </PageHeader>
      <section className="space-y-4 p-4">
        <Card>
          <CardHeader><CardTitle>Fuel Logs</CardTitle></CardHeader>
          <CardContent>
            <DataTable<FuelLog>
              data={fuel.data ?? []}
              columns={[
                { key: "vehicle", header: "Vehicle", render: (row) => row.vehicleName },
                { key: "date", header: "Date", render: (row) => row.date },
                { key: "liters", header: "Liters", render: (row) => `${row.fuelQuantity} L` },
                { key: "cost", header: "Cost", render: (row) => `₹${row.fuelCost.toLocaleString()}` },
                { key: "station", header: "Station", render: (row) => row.fuelStation },
              ]}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Other Expenses</CardTitle></CardHeader>
          <CardContent>
            <DataTable<Expense>
              data={expenses.data ?? []}
              columns={[
                { key: "type", header: "Type", render: (row) => row.expenseType },
                { key: "vehicle", header: "Vehicle", render: (row) => row.vehicleName },
                { key: "date", header: "Date", render: (row) => row.date },
                { key: "amount", header: "Amount", render: (row) => `₹${row.amount.toLocaleString()}` },
                { key: "status", header: "Status", render: () => <StatusBadge value="COMPLETED" /> },
              ]}
            />
          </CardContent>
        </Card>
        <p className="text-right text-sm font-bold text-app-warning">Total operational cost: ₹{total.toLocaleString()}</p>
      </section>
    </>
  );
}
