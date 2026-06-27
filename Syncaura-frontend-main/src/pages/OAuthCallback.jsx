import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { handleOAuthCallback } from "../redux/features/authThunks";

/**
 * OAuthCallback.jsx
 *
 * This page is the redirect target after a backend OAuth flow (Google / Facebook / GitHub).
 *
 * Expected URL formats your backend can use:
 *   A) Token-based  → /auth/callback?token=ACCESS_TOKEN&refreshToken=REFRESH_TOKEN&userId=...
 *   B) Code-based   → /auth/callback?code=AUTH_CODE  (backend exchange happens server-side already)
 *
 * The component:
 *   1. Reads query params from the URL
 *   2. Dispatches handleOAuthCallback thunk which validates / exchanges tokens with backend
 *   3. On success → stores tokens & user in Redux + localStorage, redirects by role
 *   4. On failure → shows error with a link back to sign-in
 */
const OAuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const processCallback = async () => {
      // --- Read all possible query params the backend might send ---
      const token       = searchParams.get("token");
      const accessToken = searchParams.get("accessToken");
      const refreshToken = searchParams.get("refreshToken");
      const code        = searchParams.get("code");
      const error       = searchParams.get("error");
      const provider    = searchParams.get("provider") || "oauth";

      // If the backend signals an error directly
      if (error) {
        setStatus("error");
        setErrorMsg(decodeURIComponent(error));
        return;
      }

      // Must have at least one token or a code
      if (!token && !accessToken && !code) {
        setStatus("error");
        setErrorMsg("No authentication token received from provider. Please try again.");
        return;
      }

      try {
        // Dispatch the thunk — it will call backend to validate / complete the flow
        const result = await dispatch(
          handleOAuthCallback({
            token: token || accessToken,
            refreshToken,
            code,
            provider,
          })
        ).unwrap();

        setStatus("success");

        // Brief success flash, then redirect based on user role
        setTimeout(() => {
          const role = result?.user?.role;
          if (role === "Admin") {
            navigate("/admin", { replace: true });
          } else if (role === "Co-Admin") {
            navigate("/co-admin", { replace: true });
          } else {
            navigate("/user-dashboard", { replace: true });
          }
        }, 1200);
      } catch (err) {
        setStatus("error");
        setErrorMsg(err || "Authentication failed. Please try signing in again.");
      }
    };

    processCallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl shadow-2xl p-10 flex flex-col items-center gap-6 max-w-sm w-full mx-4">

        {status === "loading" && (
          <>
            <Loader2 className="size-14 text-blue-600 animate-spin" />
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Signing you in…
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Please wait while we verify your account.
              </p>
            </div>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle className="size-14 text-green-500" />
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Login Successful!
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Redirecting to your dashboard…
              </p>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle className="size-14 text-red-500" />
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Authentication Failed
              </h2>
              <p className="text-sm text-red-400 mt-2 break-words">{errorMsg}</p>
            </div>
            <button
              onClick={() => navigate("/sign-in", { replace: true })}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors"
            >
              Back to Sign In
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default OAuthCallback;
