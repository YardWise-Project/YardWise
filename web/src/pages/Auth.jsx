import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Authentication service.
import { login } from "../services/auth/auth.js";

const buttonStyle =
  "rounded-md border px-4 py-2.5 text-sm font-medium cursor-pointer hover:opacity-70 focus-visible:outline-2";

const inputStyle =
  "mt-2 block w-full rounded-md border px-3 py-2.5 text-sm";

function InputField({ label, className = "", ...props }) {
  return (
    <label className={`block text-sm font-medium ${className}`}>
      {label}
      <input className={inputStyle} {...props} />
    </label>
  );
}

export default function Auth() {
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Authenticate the user when the login form is submitted.
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    try {
      // Log in using the existing authentication service.
      const { data, error } = await login(email, password);

      if (error || !data?.session) {
        setError(error?.message || "Unable to log in.");
        return;
      }

      // Redirect after successful login.
      navigate("/dashboard");

    } catch {
      setError("Unable to log in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="w-full max-w-[380px]">
        <h1 className="text-3xl text-center font-semibold tracking-tight">
          Login
        </h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">

          {/* Display authentication errors. */}
          {error && (
            <p role="alert" className="rounded-md border p-3 text-sm">
              {error}
            </p>
          )}

          {/* Email address. */}
          <InputField
            label="Email"
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            required
            disabled={isLoading}
          />

          {/* Password. */}
          <InputField
            label="Password"
            type="password"
            id="password"
            name="password"
            autoComplete="current-password"
            required
            disabled={isLoading}
          />

          {/* Login button. */}
          <div className="pt-1">
            <button
              type="submit"
              className={`${buttonStyle} w-full`}
              disabled={isLoading}
            >
              {isLoading ? "Logging in..." : "Log in"}
            </button>
          </div>

        </form>
      </div>
    </main>
  );
}
