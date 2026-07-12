import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { register, roles } from "@/services/authService";

const schema = z
  .object({
    firstName: z.string().min(1, "Required"),
    lastName: z.string().min(1, "Required"),
    email: z.string().email("Invalid email"),
    phone: z.string().optional(),
    password: z.string().min(8, "Minimum 8 characters"),
    confirmPassword: z.string().min(1, "Required"),
    roleName: z.string().min(1, "Select a role"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

export function SignupPage() {
  const navigate = useNavigate();
  const roleQuery = useQuery({ queryKey: ["public-roles"], queryFn: roles });
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", password: "", confirmPassword: "", roleName: "" },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await register({ ...values, phone: values.phone ?? "" });
      toast.success("Account created. Please sign in.");
      navigate("/login");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Registration failed";
      toast.error(msg);
    }
  };

  const err = form.formState.errors;

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[42%_58%]">
      <section className="flex flex-col justify-between bg-[#172029] p-8 text-white md:p-12">
        <div>
          <div className="mb-10 flex h-10 w-10 items-center justify-center rounded-erp border border-app-warning/50 bg-app-warning/20">
            <ShieldCheck className="h-5 w-5 text-app-warning" />
          </div>
          <h1 className="text-2xl font-bold">TransitOps</h1>
          <p className="mt-1 text-sm text-slate-300">Smart Transport Operations Platform</p>
        </div>
        <div className="max-w-sm space-y-3 text-sm text-slate-200">
          <p className="text-base font-semibold">Join your team.</p>
          {(roleQuery.data ?? []).map((role) => (
            <p key={role} className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-app-warning" />
              {role}
            </p>
          ))}
        </div>
        <p className="text-xs text-slate-500">TRANSITOPS © 2026 - RBAC enabled</p>
      </section>
      <section className="flex items-center justify-center px-6 py-10">
        <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-md space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-app-text">Create an account</h2>
            <p className="mt-1 text-sm text-app-muted">Fill in the details to register.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-sm font-medium">
              <span>First Name</span>
              <Input {...form.register("firstName")} />
              {err.firstName && <span className="text-xs text-app-danger">{err.firstName.message}</span>}
            </label>
            <label className="block space-y-1 text-sm font-medium">
              <span>Last Name</span>
              <Input {...form.register("lastName")} />
              {err.lastName && <span className="text-xs text-app-danger">{err.lastName.message}</span>}
            </label>
          </div>
          <label className="block space-y-1 text-sm font-medium">
            <span>Email</span>
            <Input type="email" {...form.register("email")} />
            {err.email && <span className="text-xs text-app-danger">{err.email.message}</span>}
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Phone Number</span>
            <Input type="tel" {...form.register("phone")} />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Role</span>
            <select
              {...form.register("roleName")}
              className="flex h-9 w-full rounded-erp border border-app-border bg-white px-3 py-1 text-sm text-app-text shadow-sm focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select a role</option>
              {(roleQuery.data ?? []).map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            {err.roleName && <span className="text-xs text-app-danger">{err.roleName.message}</span>}
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Password</span>
            <Input type="password" {...form.register("password")} />
            {err.password && <span className="text-xs text-app-danger">{err.password.message}</span>}
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Confirm Password</span>
            <Input type="password" {...form.register("confirmPassword")} />
            {err.confirmPassword && <span className="text-xs text-app-danger">{err.confirmPassword.message}</span>}
          </label>
          <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
            Register
          </Button>
          <p className="text-center text-sm text-app-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary">
              Login
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
