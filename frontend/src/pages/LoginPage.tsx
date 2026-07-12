import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { roles } from "@/services/authService";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const roleQuery = useQuery({ queryKey: ["public-roles"], queryFn: roles });
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (values: FormValues) => {
    try {
      await login(values.email, values.password);
      navigate("/dashboard");
    } catch {
      toast.error("Login failed. Please check your backend and credentials.");
    }
  };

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
          <p className="text-base font-semibold">One login. Your role.</p>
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
        <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-md space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-app-text">Sign in to your account</h2>
            <p className="mt-1 text-sm text-app-muted">Enter your credentials to continue.</p>
          </div>
          <label className="block space-y-1 text-sm font-medium">
            <span>Email</span>
            <Input {...form.register("email")} />
            {form.formState.errors.email && <span className="text-xs text-app-danger">{form.formState.errors.email.message}</span>}
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Password</span>
            <Input type="password" {...form.register("password")} />
            {form.formState.errors.password && <span className="text-xs text-app-danger">{form.formState.errors.password.message}</span>}
          </label>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-app-muted">
              <CheckCircle2 className="h-4 w-4 text-app-success" /> Remember me
            </span>
            <button type="button" className="font-medium text-primary">Forgot password?</button>
          </div>
          <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
            Sign In
          </Button>
          <div className="rounded-erp border border-app-border bg-app-background p-3 text-xs text-app-muted">
            Admin can access all modules. Fleet, Safety, Driver and Finance roles use configurable permissions from Settings.
          </div>
          <p className="text-center text-sm text-app-muted">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="font-medium text-primary">Create one</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
