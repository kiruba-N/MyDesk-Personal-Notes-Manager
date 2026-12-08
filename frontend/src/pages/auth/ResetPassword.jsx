import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { toast } from "sonner";

import api from "../../services/api";
import useSubmitLock from "../../hooks/useSubmitLock";
import AuthCardLayout from "../../components/auth/AuthCardLayout";
import PasswordInput from "../../components/common/PasswordInput";
import { isValidPassword } from "../../utils/validation";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { isSubmitting: loading, run: runSubmit } = useSubmitLock();

  function handleSubmit(e) {
    e.preventDefault();

    runSubmit(async () => {
      if (!password || !confirmPassword) {
        toast.error("Please enter and confirm your new password.");
        return;
      }

      if (!isValidPassword(password)) {
        toast.error(
          "Password must contain at least 8 characters and one number."
        );
        return;
      }

      if (password !== confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }

      try {
        const response = await api.post(
          `/auth/reset-password/${token}`,
          {
            password,
            confirmPassword,
          }
        );

        toast.success(response.data.message);

        navigate("/login");
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to reset password. Please try again."
        );
      }
    });
  }

  return (
    <AuthCardLayout
      icon={<LockKeyhole size={30} />}
      title="Reset Password"
      subtitle="Create a new password for your MyDesk account."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            New Password
          </label>

          <PasswordInput
            leftIcon={<LockKeyhole size={18} className="text-slate-400" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            inputClassName="w-full py-3 text-sm outline-none"
            buttonClassName="text-slate-400 hover:text-slate-600"
            iconSize={18}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Confirm New Password
          </label>

          <PasswordInput
            leftIcon={<LockKeyhole size={18} className="text-slate-400" />}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            inputClassName="w-full py-3 text-sm outline-none"
            buttonClassName="text-slate-400 hover:text-slate-600"
            iconSize={18}
          />
        </div>

        <p className="text-xs text-slate-500">
          Password must contain at least 8 characters and one number.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </AuthCardLayout>
  );
}

export default ResetPassword;
