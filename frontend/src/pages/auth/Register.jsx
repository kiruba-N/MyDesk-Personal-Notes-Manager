import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";
import useSubmitLock from "../../hooks/useSubmitLock";
import AuthSplitLayout from "../../components/auth/AuthSplitLayout";
import PasswordInput from "../../components/common/PasswordInput";

function Register() {
  const { isSubmitting, run: runSubmit } = useSubmitLock();

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);

    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(
      formData.get("confirmPassword") || ""
    );

    runSubmit(async () => {
      if (!fullName || !email || !password || !confirmPassword) {
        toast.error("Please fill in all the fields.");
        return;
      }

      if (password.length < 8) {
        toast.error("Password must contain at least 8 characters.");
        return;
      }

      if (!/\d/.test(password)) {
        toast.error("Password must include at least one number.");
        return;
      }

      if (password !== confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }

      try {
        await register({
          fullName,
          email,
          password,
          confirmPassword,
        });

        toast.success("Account created successfully!");

        navigate("/dashboard", { replace: true });
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Registration failed. Please try again."
        );
      }
    });
  };

  return (
    <AuthSplitLayout
      title="Create an account"
      subtitle="Set up your personal workspace in under a minute."
      centerClassName="py-8"
    >
      <form onSubmit={handleRegister} className="space-y-5">
        {/* Full Name */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Full name
          </label>

          <input
            type="text"
            name="fullName"
            placeholder="Enter your full name"
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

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
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Password
          </label>

          <PasswordInput
            name="password"
            placeholder="At least 8 characters"
            minLength={8}
            required
          />

          <p className="mt-2 text-xs text-gray-500">
            Use 8 or more characters, including a number.
          </p>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Confirm password
          </label>

          <PasswordInput
            name="confirmPassword"
            placeholder="Re-enter your password"
            minLength={8}
            required
          />
        </div>

        {/* Create Account Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      {/* Login Link */}
      <p className="mt-8 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          Log in
        </Link>
      </p>
    </AuthSplitLayout>
  );
}

export default Register;
