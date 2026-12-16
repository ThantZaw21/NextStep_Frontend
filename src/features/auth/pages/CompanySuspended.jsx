import { ShieldAlert, Mail, LogOut, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

function CompanySuspended() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-5 py-10">
      <div className="w-full max-w-[440px] rounded-xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
        {/* Status icon and label */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
            <ShieldAlert size={21} className="text-red-600" />
          </div>

          <span className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
            Account suspended
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-[22px] font-semibold tracking-tight text-slate-900">
          Company access restricted
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Your company account has been suspended by the administrator. Access
          to your company workspace and related services is currently
          unavailable.
        </p>

        {/* Support information */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-sm font-medium text-slate-800">
            Think this is a mistake?
          </p>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Contact our support team to request a review of your account.
          </p>

          <a
            href="mailto:avocado215204@gmail.com"
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            <Mail size={16} />
            avocado215204@gmail.com
          </a>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-col gap-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#163A63]"
          >
            <LogOut size={16} />
            Sign out
          </button>

          <button
            onClick={() => navigate(-1)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Go back
          </button>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} NextStep
          </p>
        </div>
      </div>
    </div>
  );
}

export default CompanySuspended;
