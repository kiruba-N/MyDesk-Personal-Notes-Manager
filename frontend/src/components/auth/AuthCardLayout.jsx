import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

function AuthCardLayout({ icon, title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            {icon}
          </div>
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            {title}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {subtitle}
          </p>
        </div>

        {children}

        <div className="mt-6 border-t border-slate-100 pt-5 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AuthCardLayout;

