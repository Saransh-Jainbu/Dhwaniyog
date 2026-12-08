import { Navigate, Outlet, useOutletContext } from "react-router-dom";

// Only lets the given role through; everyone else goes to their own home.
export default function RoleGate({ role }) {
  const staff = useOutletContext();
  return staff.role === role ? <Outlet context={staff} /> : <Navigate to="/app" replace />;
}
