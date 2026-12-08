import { useEffect } from "react";
import { Link } from "react-router-dom";
import { authClient, call, clearToken } from "../auth/client";
import AuthLayout from "../components/AuthLayout";

const Logout = () => {
  useEffect(() => { clearToken(); call(() => authClient.signOut()); }, []);
  return (
    <AuthLayout title="Signed out" subtitle="You have been signed out safely.">
      <div className="flex flex-wrap gap-3">
        <Link to="/login" className="t-btn-dark">Sign in again</Link>
        <Link to="/" className="t-btn-ghost">Home</Link>
      </div>
    </AuthLayout>
  );
};
export default Logout;
