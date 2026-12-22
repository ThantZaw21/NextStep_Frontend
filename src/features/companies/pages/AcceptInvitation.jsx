
import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import companyInvitationService from "../../../services/api/companyInvitationService";
import { getAuthenticatedUser } from "../../../services/api/authApi";
import {
  clearAuth,
  getAuthUser,
  saveAuth,
} from "../../../services/api/authStorage";

export default function AcceptInvitation() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  // Check whether the user is already authenticated.
  // This matches the auth_token key used by your Axios interceptor.
  const isAuthenticated = Boolean(localStorage.getItem("auth_token"));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [emailMismatch, setEmailMismatch] = useState(false);
  const signedInEmail = getAuthUser()?.email;

  // Accept the invitation through the Laravel API.
  const handleAcceptInvitation = async () => {
    if (!token || loading) return;

    try {
      setLoading(true);
      setError("");
      setEmailMismatch(false);

      const response =
        await companyInvitationService.acceptInvitation(token);

      const invitationData =
        response?.data?.data ?? response?.data ?? response;
      const acceptedCompanyId = invitationData?.company_id;
      const acceptedCompanyName =
        invitationData?.company_name || "the company";
      const currentUser = getAuthUser();

      if (currentUser && acceptedCompanyId) {
        const companies = (currentUser.companies || []).filter(
          (company) => String(company.id) !== String(acceptedCompanyId),
        );

        saveAuth({
          user: {
            ...currentUser,
            companies: [
              ...companies,
              {
                id: acceptedCompanyId,
                name: acceptedCompanyName,
                role: "recruiter",
              },
            ],
          },
        });
      }

      try {
        const authenticatedUser = await getAuthenticatedUser();

        if (authenticatedUser.user) {
          saveAuth({ user: authenticatedUser.user });
        }
      } catch (refreshError) {
        console.error(
          "Invitation accepted, but the account membership could not be refreshed:",
          refreshError,
        );
      }

      setCompanyName(acceptedCompanyName);
      setSuccess(true);
    } catch (err) {
      setError(
        err.message || "Unable to accept the invitation. Please try again."
      );
      setEmailMismatch(
        err.message === "This invitation was sent to a different email address."
      );
    } finally {
      setLoading(false);
    }
  };

  // Preserve the invitation URL when redirecting the user to login.
  const invitationUrl = `${location.pathname}${location.search}`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        {/* Heading */}
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
            {success ? (
              <svg
                className="h-7 w-7 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                className="h-7 w-7 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m16-10a4 4 0 00-4-4m4 4a4 4 0 01-4 4m-4-4a4 4 0 10-8 0 4 4 0 008 0z"
                />
              </svg>
            )}
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {success
              ? "Invitation Accepted"
              : "Accept Company Invitation"}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {success
              ? `You have successfully joined ${companyName}.`
              : "You've been invited to join a company as a recruiter."}
          </p>
        </div>

        {/* Missing invitation token */}
        {!token && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-center">
            <p className="text-sm font-medium text-red-700">
              Invalid invitation link.
            </p>
            <p className="mt-1 text-sm text-red-600">
              No invitation token was provided. Please use the link from your
              invitation email.
            </p>
          </div>
        )}

        {/* User is not logged in */}
        {token && !isAuthenticated && (
          <div className="mt-6">
            <p className="text-center text-sm leading-6 text-slate-600">
              Please log in using the email address that received this
              invitation before accepting it.
            </p>

            <Link
              to="/login"
              state={{ from: invitationUrl }}
              className="mt-5 flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Log in to Continue
            </Link>
          </div>
        )}

        {/* Authenticated user: accept invitation */}
        {token && isAuthenticated && !success && (
          <div className="mt-6">
            <p className="text-center text-sm leading-6 text-slate-600">
              Confirm that you want to join this company. Your account must
              use the same verified email address that received the invitation.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {emailMismatch && (
              <div className="mt-4 text-center">
                <p className="text-sm leading-6 text-slate-600">
                  {signedInEmail
                    ? `You are signed in as ${signedInEmail}.`
                    : "You are signed in to a different account."}{" "}
                  Sign in with the email address that received this invitation.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    clearAuth();
                    navigate("/login", {
                      replace: true,
                      state: { from: invitationUrl },
                    });
                  }}
                  className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Switch account
                </button>
              </div>
            )}

            {!emailMismatch && (
              <button
                type="button"
                onClick={handleAcceptInvitation}
                disabled={loading}
                className="mt-5 flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Accepting Invitation..." : "Accept Invitation"}
              </button>
            )}
          </div>
        )}

        {/* Successful acceptance */}
        {success && (
          <div className="mt-6">
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center">
              <p className="text-sm font-medium text-green-700">
                You are now a member of {companyName}.
              </p>
            </div>

            <Link
              to="/dashboard"
              className="mt-5 flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Continue to Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
