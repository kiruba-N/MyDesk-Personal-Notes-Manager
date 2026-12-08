import { useState } from "react";
import { Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import api from "../../services/api";
import useSubmitLock from "../../hooks/useSubmitLock";
import AuthCardLayout from "../../components/auth/AuthCardLayout";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const { isSubmitting: loading, run: runSubmit } = useSubmitLock();

  function handleSubmit(e) {
    e.preventDefault();

    runSubmit(async () => {
      if (!email.trim()) {
        toast.error("Please enter your email address.");
        return;
      }

      try {
        const response = await api.post("/auth/forgot-password", {
          email: email.trim(),
        });

        toast.success(response.data.message);
        setEmail("");
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to send reset link. Please try again."
        );
      }
    });
  }

  return (
    <AuthCardLayout
      icon={<ShieldCheck size={30} />}
      title="Forgot Password?"
      subtitle="Enter your email address. We'll help you reset your password."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Email Address
          </label>

          <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 focus-within:border-blue-500">
            <Mail size={18} className="text-slate-400" />

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full py-3 text-sm outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
    </AuthCardLayout>
  );
}

export default ForgotPassword;
