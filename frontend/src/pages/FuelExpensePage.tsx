import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable } from "@/components/common/DataTable";
import { Modal } from "@/components/common/Modal";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/services/dataService";
import type { Expense, FuelLog } from "@/types/transit";
import { apiErrorMessage } from "@/utils/apiError";

const fuelSchema = z.object({
  vehicleId: z.string().min(1),
  tripId: z.string().optional(),
  fuelQuantity: z.coerce.number().positive(),
  fuelCost: z.coerce.number().nonnegative(),
  fuelStation: z.string().min(2),
  currentOdometer: z.coerce.number().positive(),
  date: z.string().min(1),
  remarks: z.string().optional(),
});

const expenseSchema = z.object({
  vehicleId: z.string().min(1),
  tripId: z.string().optional(),
  expenseType: z.enum(["TOLL", "PERMIT", "PARKING", "REPAIR", "OTHER"]),
  amount: z.coerce.number().nonnegative(),
  description: z.string().min(2),
  date: z.string().min(1),
});

type FuelFormValues = z.infer<typeof fuelSchema>;
type ExpenseFormValues = z.infer<typeof expenseSchema>;

export function FuelExpensePage() {
  const queryClient = useQueryClient();
  const [fuelOpen, setFuelOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const fuel = useQuery({ queryKey: ["fuel"], queryFn: dataService.fuelLogs });
  const expenses = useQuery({ queryKey: ["expenses"], queryFn: dataService.expenses });
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: dataService.vehicles });
  const trips = useQuery({ queryKey: ["trips"], queryFn: dataService.trips });
  const fuelForm = useForm<FuelFormValues>({
    resolver: zodResolver(fuelSchema),
    defaultValues: {
      vehicleId: "",
      tripId: "",
      fuelQuantity: 0,
      fuelCost: 0,
      fuelStation: "",
      currentOdometer: 0,
      date: new Date().toISOString().slice(0, 10),
      remarks: "",
    },
  });
  const expenseForm = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      vehicleId: "",
      tripId: "",
      expenseType: "TOLL",
      amount: 0,
      description: "",
      date: new Date().toISOString().slice(0, 10),
    },
  });
  const refreshFinance = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["fuel"] }),
      queryClient.invalidateQueries({ queryKey: ["expenses"] }),
      queryClient.invalidateQueries({ queryKey: ["reports"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["vehicles"] }),
    ]);
  };
  const createFuel = useMutation({
    mutationFn: dataService.createFuelLog,
    onSuccess: async () => {
      toast.success("Fuel log saved to database");
      setFuelOpen(false);
      fuelForm.reset();
      await refreshFinance();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Fuel log save failed")),
  });
  const createExpense = useMutation({
    mutationFn: dataService.createExpense,
    onSuccess: async () => {
      toast.success("Expense saved to database");
      setExpenseOpen(false);
      expenseForm.reset();
      await refreshFinance();
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Expense save failed")),
  });
  const total = [...(fuel.data ?? []).map((row) => row.fuelCost), ...(expenses.data ?? []).map((row) => row.amount)].reduce((sum, value) => sum + value, 0);

  return (
    <>
      <PageHeader title="Fuel & Expense Management">
        <Button onClick={() => setFuelOpen(true)}><Plus className="h-4 w-4" /> Log Fuel</Button>
        <Button onClick={() => setExpenseOpen(true)}><Plus className="h-4 w-4" /> Add Expense</Button>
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
      <Modal open={fuelOpen} title="Log Fuel" onClose={() => setFuelOpen(false)}>
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={fuelForm.handleSubmit((values) => createFuel.mutate({
            ...values,
            vehicleId: Number(values.vehicleId),
            tripId: values.tripId ? Number(values.tripId) : undefined,
          }))}
        >
          <Select {...fuelForm.register("vehicleId")}>
            <option value="">Select vehicle</option>
            {vehicles.data?.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.vehicleName}</option>)}
          </Select>
          <Select {...fuelForm.register("tripId")}>
            <option value="">No trip</option>
            {trips.data?.map((trip) => <option key={trip.id} value={trip.id}>{trip.tripNumber}</option>)}
          </Select>
          <Input type="number" placeholder="Fuel Quantity" {...fuelForm.register("fuelQuantity")} />
          <Input type="number" placeholder="Fuel Cost" {...fuelForm.register("fuelCost")} />
          <Input placeholder="Fuel Station" {...fuelForm.register("fuelStation")} />
          <Input type="number" placeholder="Current Odometer" {...fuelForm.register("currentOdometer")} />
          <Input type="date" {...fuelForm.register("date")} />
          <Input placeholder="Remarks" {...fuelForm.register("remarks")} />
          <div className="flex justify-end gap-2 md:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setFuelOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createFuel.isPending}>Save Fuel Log</Button>
          </div>
        </form>
      </Modal>
      <Modal open={expenseOpen} title="Add Expense" onClose={() => setExpenseOpen(false)}>
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={expenseForm.handleSubmit((values) => createExpense.mutate({
            ...values,
            vehicleId: Number(values.vehicleId),
            tripId: values.tripId ? Number(values.tripId) : undefined,
          }))}
        >
          <Select {...expenseForm.register("vehicleId")}>
            <option value="">Select vehicle</option>
            {vehicles.data?.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.vehicleName}</option>)}
          </Select>
          <Select {...expenseForm.register("tripId")}>
            <option value="">No trip</option>
            {trips.data?.map((trip) => <option key={trip.id} value={trip.id}>{trip.tripNumber}</option>)}
          </Select>
          <Select {...expenseForm.register("expenseType")}>
            <option value="TOLL">Toll</option>
            <option value="PERMIT">Permit</option>
            <option value="PARKING">Parking</option>
            <option value="REPAIR">Repair</option>
            <option value="OTHER">Other</option>
          </Select>
          <Input type="number" placeholder="Amount" {...expenseForm.register("amount")} />
          <Input className="md:col-span-2" placeholder="Description" {...expenseForm.register("description")} />
          <Input type="date" {...expenseForm.register("date")} />
          <div className="flex justify-end gap-2 md:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setExpenseOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createExpense.isPending}>Save Expense</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
