import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { AnimatedPage } from "@/components/common/AnimatedPage";

const adminSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

const ADMIN_EMAIL = "admin@sia.com";
const ADMIN_PASSWORD = "Admin@123";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  return (
    <AnimatedPage>
      <section className="section-odd pt-32 pb-16">
        <div className="sia-container max-w-xl">
          <div className="sia-card">
            <h1 className="sia-h2">Admin Login</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Use the admin credentials to access content dashboard.
            </p>
            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                setError("");
                const data = new FormData(event.currentTarget);
                const parsed = adminSchema.safeParse({
                  email: data.get("email"),
                  password: data.get("password"),
                });
                if (!parsed.success) {
                  setError("Enter valid credentials");
                  return;
                }
                if (parsed.data.email !== ADMIN_EMAIL || parsed.data.password !== ADMIN_PASSWORD) {
                  setError("Invalid admin credentials");
                  return;
                }
                window.localStorage.setItem("sia-admin-auth", "true");
                navigate("/admin");
              }}
            >
              <input
                name="email"
                placeholder="Admin email"
                className="h-12 w-full rounded-xl border border-input bg-card px-4 text-sm"
              />
              <input
                name="password"
                type="password"
                placeholder="Admin password"
                className="h-12 w-full rounded-xl border border-input bg-card px-4 text-sm"
              />
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <button type="submit" className="sia-button-primary w-full">
                Login as Admin
              </button>
            </form>
            <p className="mt-4 rounded-xl bg-purple-pale p-3 text-xs text-primary">
              Demo credentials: admin@sia.com / Admin@123
            </p>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
