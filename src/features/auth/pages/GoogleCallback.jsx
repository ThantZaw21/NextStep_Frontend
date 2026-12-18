import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAuthenticatedUser,
  verifyGoogleTwoFactor,
} from "../../../services/api/authApi";
import { saveAuth } from "../../../services/api/authStorage";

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
    if (error || !token || challengeToken) {
      return;
    }

    saveAuth({ token });

    getAuthenticatedUser()
      .then((response) => {
        const user = response.user;

        if (!user) {
          throw new Error("Unable to retrieve authenticated user information.");
        }

        saveAuth({ token, user });
        navigate("/", { replace: true });
      })
      .catch((requestError) => {
        setErrorMessage(
          requestError.response?.data?.message ||
            requestError.message ||
            "Google sign-in could not be completed.",
        );
      });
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
        throw new Error("Two-factor verification did not return an access token.");
      }

      saveAuth({ token: result.token });

      const response = await getAuthenticatedUser();
      const user = response.user;

      if (!user) {
        throw new Error("Unable to retrieve authenticated user information.");
      }

      saveAuth({ token: result.token, user });
      navigate("/", { replace: true });
    } catch (requestError) {
      setErrorMessage(
        requestError.message || "Two-factor verification failed. Please try again.",
      );
    } finally {
      setVerifying(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F4F5] px-6">
      <div className="w-full max-w-sm rounded-xl border border-[#E4E4E7] bg-white p-6 text-center">
        {challengeToken ? (
          <>
            <h1 className="text-lg font-semibold text-[#18181B]">
              Verify your identity
            </h1>
            <p className="mt-2 text-sm text-[#71717A]">
              Enter the code from your authenticator app or a recovery code.
            </p>
            {errorMessage && (
              <p className="mt-3 text-sm text-red-600">{errorMessage}</p>
            )}
            <form onSubmit={handleTwoFactorSubmit} className="mt-5 space-y-3">
              <input
                type="text"
                name="code"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Verification or recovery code"
                required
                className="h-11 w-full rounded-lg border border-[#E4E4E7] px-3 text-center text-sm outline-none focus:border-[#1936B8]"
              />
              <button
                type="submit"
                disabled={verifying}
                className="h-11 w-full rounded-lg bg-[#1936B8] text-sm font-semibold text-white disabled:opacity-60"
              >
                {verifying ? "Verifying..." : "Verify and continue"}
              </button>
            </form>
          </>
        ) : errorMessage ? (
          <>
            <p className="text-sm font-semibold text-red-600">Sign-in failed</p>
            <p className="mt-2 text-sm text-[#71717A]">{errorMessage}</p>
            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="mt-5 h-10 rounded-lg bg-[#1936B8] px-5 text-sm font-semibold text-white"
            >
              Back to login
            </button>
          </>
        ) : (
          <p className="text-sm font-semibold text-[#18181B]">
            Completing Google sign-in...
          </p>
        )}
      </div>
    </main>
  );
}
