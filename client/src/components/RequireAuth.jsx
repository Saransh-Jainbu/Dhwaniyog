import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/authentication";

// Redirects to sign-in when there is no Firebase session. (The API enforces this too.)
export default function RequireAuth({ to = "/studentlogin" }) {
  const [state, setState] = useState("loading");
  useEffect(() => onAuthStateChanged(auth, (u) => setState(u ? "in" : "out")), []);
  if (state === "loading") return <div className="min-h-screen grid place-items-center bg-[#12100E] text-[#EFE6D2]/60 text-sm tracking-widest uppercase">Loading</div>;
  return state === "in" ? <Outlet /> : <Navigate to={to} replace />;
}
