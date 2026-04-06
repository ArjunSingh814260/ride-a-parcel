import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCredentials, logout } from "@/store/authSlice";
import { useSendOtpMutation, useVerifyOtpMutation } from "@/store/ridepackApi";
import { getRtkErrorMessage } from "@/utils/errorMessage";

export const LoginPanel = () => {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const [phoneNumber, setPhoneNumber] = useState("+14155552671");
  const [countryCode, setCountryCode] = useState("");
  const [otp, setOtp] = useState("");
  const [pasteToken, setPasteToken] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const [sendOtp, sendOtpState] = useSendOtpMutation();
  const [verifyOtp, verifyOtpState] = useVerifyOtpMutation();

  const handleSendOtp = async () => {
    setStatus(null);
    try {
      const body = phoneNumber.trim().startsWith("+")
        ? { phoneNumber: phoneNumber.trim() }
        : { countryCode: countryCode.trim() || "+1", phoneNumber: phoneNumber.replace(/\D/g, "") };
      const res = await sendOtp(body).unwrap();
      setStatus(res.message ?? "OTP sent");
    } catch (e) {
      setStatus(getRtkErrorMessage(e));
    }
  };

  const handleVerifyOtp = async () => {
    setStatus(null);
    try {
      const body = phoneNumber.trim().startsWith("+")
        ? { phoneNumber: phoneNumber.trim(), otp: otp.trim() }
        : {
            countryCode: countryCode.trim() || "+1",
            phoneNumber: phoneNumber.replace(/\D/g, ""),
            otp: otp.trim(),
          };
      const data = await verifyOtp(body).unwrap();
      dispatch(
        setCredentials({ accessToken: data.accessToken, refreshToken: data.refreshToken })
      );
      setStatus(`Signed in as ${data.user.id} (role: ${data.user.role ?? "user"})`);
    } catch (e) {
      setStatus(getRtkErrorMessage(e));
    }
  };

  const handlePasteToken = () => {
    const t = pasteToken.trim();
    if (!t) {
      setStatus("Paste a JWT first");
      return;
    }
    dispatch(setCredentials({ accessToken: t }));
    setStatus("Token saved from paste");
  };

  const handleLogout = () => {
    dispatch(logout());
    setStatus("Logged out");
  };

  return (
    <section
      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
      aria-labelledby="login-heading"
    >
      <h2 id="login-heading" className="text-lg font-semibold text-white">
        Auth
      </h2>
      <p className="mt-1 text-sm text-slate-400">
        Use phone OTP (same as mobile) or paste an access token from another client.
      </p>

      <div className="mt-4 space-y-3">
        <div>
          <label className="text-xs font-medium text-slate-400" htmlFor="phone">
            Phone (E.164 like +91… or national + country below)
          </label>
          <input
            id="phone"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-500/40 focus:ring-2"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            autoComplete="tel"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-400" htmlFor="cc">
            Country code (only if phone has no +)
          </label>
          <input
            id="cc"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-500/40 focus:ring-2"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            placeholder="+91"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium text-white hover:bg-slate-600 disabled:opacity-50"
            onClick={handleSendOtp}
            disabled={sendOtpState.isLoading}
            aria-label="Send OTP"
          >
            Send OTP
          </button>
          <input
            className="w-28 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-500/40 focus:ring-2"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="6-digit OTP"
            inputMode="numeric"
            aria-label="OTP code"
          />
          <button
            type="button"
            className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
            onClick={handleVerifyOtp}
            disabled={verifyOtpState.isLoading}
            aria-label="Verify OTP"
          >
            Verify
          </button>
        </div>

        <div className="border-t border-slate-800 pt-3">
          <label className="text-xs font-medium text-slate-400" htmlFor="paste-jwt">
            Or paste access token
          </label>
          <textarea
            id="paste-jwt"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-emerald-500/40 focus:ring-2"
            rows={2}
            value={pasteToken}
            onChange={(e) => setPasteToken(e.target.value)}
            placeholder="eyJhbGciOi..."
            aria-label="Paste JWT access token"
          />
          <button
            type="button"
            className="mt-2 rounded-lg bg-slate-700 px-3 py-2 text-sm text-white hover:bg-slate-600"
            onClick={handlePasteToken}
          >
            Use pasted token
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-lg border border-red-900/60 px-3 py-2 text-sm text-red-300 hover:bg-red-950/40"
            onClick={handleLogout}
            aria-label="Log out"
          >
            Log out
          </button>
          <span className="text-xs text-slate-500">
            Token: {accessToken ? `${accessToken.slice(0, 18)}…` : "none"}
          </span>
        </div>

        {status ? (
          <p className="rounded-lg bg-slate-950 px-3 py-2 text-sm text-amber-200" role="status">
            {status}
          </p>
        ) : null}
      </div>
    </section>
  );
};
