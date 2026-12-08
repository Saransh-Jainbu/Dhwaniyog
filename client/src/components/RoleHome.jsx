import { Navigate, useOutletContext } from "react-router-dom";

const homeFor = (role) => (role === "supervisor" ? "/supervisor" : "/therapist");

export default function RoleHome() {
  return <Navigate to={homeFor(useOutletContext().role)} replace />;
}
