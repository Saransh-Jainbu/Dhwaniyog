import { useEffect } from "react";
import { Link } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/authentication";
import AuthLayout from "../components/AuthLayout";

const Logout = () => {
  useEffect(() => {
    sessionStorage.removeItem("currentStudentId");
    signOut(auth).catch(() => {});
  }, []);
  return (
    <AuthLayout title="Signed out" subtitle="You have been signed out safely.">
      <div className="flex flex-wrap gap-3">
        <Link to="/studentlogin" className="t-btn-dark">Sign in again</Link>
        <Link to="/" className="t-btn-ghost">Home</Link>
      </div>
    </AuthLayout>
  );
};
export default Logout;
