import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { AnimatedPage } from "@/components/common/AnimatedPage";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  return (
    <AnimatedPage>
      <section className="section-odd pt-32 pb-16">
        <div className="sia-container max-w-xl">
          <div className="sia-card">
            <h1 className="sia-h2">Welcome Back</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Login to manage your courses and checkout faster.
            </p>
            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                setError("");
                const formData = new FormData(event.currentTarget);
                const parsed = loginSchema.safeParse({
                  email: formData.get("email"),
                  password: formData.get("password"),
                });
                if (!parsed.success) {
                  setError(parsed.error.issues[0]?.message ?? "Invalid credentials");
                  return;
                }
                window.localStorage.setItem("sia-user", parsed.data.email);
                window.dispatchEvent(new Event("sia-auth-updated"));
                navigate("/");
              }}
            >
              <input
                name="email"
                type="email"
                placeholder="Email"
                className="h-12 w-full rounded-xl border border-input bg-card px-4 text-sm"
              />
              <input
                name="password"
                type="password"
                placeholder="Password"
                className="h-12 w-full rounded-xl border border-input bg-card px-4 text-sm"
              />
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <button type="submit" className="sia-button-primary w-full">
                Login
              </button>
            </form>
            <p className="mt-4 text-xs text-muted-foreground">
              Need admin access?{" "}
              <Link to="/admin/login" className="font-semibold text-primary">
                Admin login
              </Link>
            </p>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
