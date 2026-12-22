import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAuthenticatedUser,
  verifyGoogleTwoFactor,
} from "../../../services/api/authApi";
import {
  getPostLoginPath,
  saveAuth,
} from "../../../services/api/authStorage";
import { LoaderCircle, ArrowLeft, ShieldAlert } from "lucide-react";

export default function GoogleCallback() {
  const navigate = useNavigate();

  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");
  const error = params.get("error");
  const challengeToken = params.get("two_factor_token");

  const [errorMessage, setErrorMessage] = useState(
    () =>
      error ||
      (!token && !challengeToken
        ? "Google sign-in did not return an access token."
        : ""),
  );

  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (error || !token || challengeToken) return;

    let isMounted = true;

    const completeGoogleLogin = async () => {
      try {
        saveAuth({ token });

        const response = await getAuthenticatedUser();
        const user = response.user;

        if (!user) {
          throw new Error("Unable to retrieve authenticated user information.");
        }

        saveAuth({ token, user });

        if (isMounted) {
          navigate(getPostLoginPath(user), { replace: true });
        }
      } catch (requestError) {
        if (isMounted) {
          setErrorMessage(
            requestError.response?.data?.message ||
              requestError.message ||
              "Google sign-in could not be completed.",
          );
        }
      }
    };

    completeGoogleLogin();

    return () => {
      isMounted = false;
    };
  }, [challengeToken, error, navigate, token]);

  async function handleTwoFactorSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setVerifying(true);

    try {
      const result = await verifyGoogleTwoFactor({
        challenge_token: challengeToken,
        code,
      });

      if (!result.token) {
        throw new Error(
          "Two-factor verification did not return an access token.",
        );
      }

      saveAuth({ token: result.token });

      const response = await getAuthenticatedUser();
      const user = response.user;

      if (!user) {
        throw new Error("Unable to retrieve authenticated user information.");
      }

      saveAuth({ token: result.token, user });
      navigate(getPostLoginPath(user), { replace: true });
    } catch (requestError) {
      setErrorMessage(
        requestError.message ||
          "Two-factor verification failed. Please try again.",
      );
    } finally {
      setVerifying(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-5 py-12">
      <div className="w-full max-w-[380px]">
        {/* Brand */}
        <div className="mb-12 text-center">
          <span className="text-xl font-bold tracking-tight text-[#18181B]">
            NextStep
          </span>
        </div>

        {challengeToken ? (
          /* Two-factor verification */
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
              Two-step verification
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#71717A]">
              Enter the verification code from your authenticator app or use a
              recovery code to continue.
            </p>

            {errorMessage && (
              <div className="mt-5 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <p className="text-sm text-red-700">{errorMessage}</p>
              </div>
            )}

            <form onSubmit={handleTwoFactorSubmit} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="verification-code"
                  className="mb-2 block text-sm font-medium text-[#27272A]"
                >
                  Authentication code
                </label>

                <input
                  id="verification-code"
                  type="text"
                  name="code"
                  autoComplete="one-time-code"
                  autoFocus
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Enter your code"
                  required
                  disabled={verifying}
                  className="h-11 w-full rounded-lg border border-[#E4E4E7] px-3.5 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10 disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={verifying || !code.trim()}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1936B8] px-4 text-sm font-semibold text-white transition hover:bg-[#152D9B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify and continue"
                )}
              </button>
            </form>
          </div>
        ) : errorMessage ? (
          /* Error state */
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
              Sign-in failed
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#71717A]">
              We couldn't complete your Google sign-in. Please try again.
            </p>

            <div className="mt-5 rounded-lg border border-red-100 bg-red-50 px-3.5 py-3">
              <p className="text-sm leading-5 text-red-700">{errorMessage}</p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="mt-7 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1936B8] text-sm font-semibold text-white transition hover:bg-[#152D9B]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </button>
          </div>
        ) : (
          /* Loading state */
          <div className="flex flex-col items-center py-8 text-center">
            <LoaderCircle className="h-7 w-7 animate-spin text-[#1936B8]" />

            <h1 className="mt-5 text-lg font-semibold text-[#18181B]">
              Signing you in
            </h1>

            <p className="mt-2 text-sm text-[#71717A]">
              Please wait while we complete your Google sign-in.
            </p>
          </div>
        )}

        {/* Footer */}
        <p className="mt-14 text-center text-xs text-[#A1A1AA]">
          © {new Date().getFullYear()} NextStep
        </p>
      </div>
    </main>
  );
}
