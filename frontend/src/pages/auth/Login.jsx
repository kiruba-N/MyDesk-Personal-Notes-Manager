import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";
import useSubmitLock from "../../hooks/useSubmitLock";
import AuthSplitLayout from "../../components/auth/AuthSplitLayout";
import PasswordInput from "../../components/common/PasswordInput";

function Login() {
  const { isSubmitting, run: runSubmit } = useSubmitLock();

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);

    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const rememberMe = formData.get("remember") === "on";

    runSubmit(async () => {
      if (!email || !password) {
        toast.error("Please enter your email and password.");
        return;
      }

      try {
        const response = await login(email, password, rememberMe);

        toast.success("Login successful!");

        if (response.user.role === "admin") {
          navigate("/admin/dashboard", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Login failed. Please try again."
        );
      }
    });
  };

  return (
    <AuthSplitLayout
      title="Welcome back"
      subtitle="Log in to pick up where you left off."
    >
      <form onSubmit={handleLogin} className="space-y-5">
        {/* Email */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Email address
          </label>

          <input
            type="email"
            name="email"
            placeholder="you@company.com"
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Password */}
        <div>
          <div className="mb-2 flex justify-between">
            <label className="text-sm font-medium text-gray-700">
              Password
            </label>

            <Link
              to="/forgot-password"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Forgot password?
            </Link>
          </div>

          <PasswordInput
            name="password"
            placeholder="Enter your password"
            required
          />
        </div>

        {/* Remember Me */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="remember"
            name="remember"
            className="h-4 w-4 accent-blue-600"
          />

          <label
            htmlFor="remember"
            className="text-sm text-gray-600"
          >
            Remember me for 30 days
          </label>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      {/* Register Link */}
      <p className="mt-8 text-center text-sm text-gray-600">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          Create an account
        </Link>
      </p>
    </AuthSplitLayout>
  );
}

export default Login;
