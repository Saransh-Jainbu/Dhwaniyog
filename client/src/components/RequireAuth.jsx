import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { authClient, call, clearToken } from "../auth/client";
import api, { errMsg } from "../lib/api";
import AuthLayout from "./AuthLayout";

const Loading = () => (
  <div className="min-h-screen grid place-items-center bg-[#12100E] text-[#EFE6D2]/60 text-sm tracking-widest uppercase">Loading</div>
);

// Checks the Neon Auth session, then asks our server who the user is (role comes from the staff list).
// Pages below read the staff record with useOutletContext().
export default function RequireAuth() {
  const location = useLocation();
  const [state, setState] = useState({ status: "loading" });

  const check = useCallback(async () => {
    const { data } = await call(() => authClient.getSession());
    if (!data?.user) return { status: "out" };
    try {
      return { status: "in", staff: (await api.get("/me")).data };
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === "EMAIL_UNVERIFIED") return { status: "unverified", email: data.user.email };
      return { status: "problem", message: errMsg(err, "Could not reach the server.") };
    }
  }, []);

  useEffect(() => { check().then(setState); }, [check]);
  const retry = () => { clearToken(); setState({ status: "loading" }); check().then(setState); };

  switch (state.status) {
    case "loading": return <Loading />;
    case "out": return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    case "unverified": return <Navigate to="/verify" replace state={{ email: state.email }} />;
    case "in": return <Outlet context={state.staff} />;
    default: return (
      <AuthLayout title="No access yet" subtitle={state.message}>
        <div className="flex flex-wrap gap-3">
          <button onClick={retry} className="t-btn-dark">Try again</button>
          <Link to="/logout" className="t-btn-ghost">Sign out</Link>
        </div>
      </AuthLayout>
    );
  }
}
