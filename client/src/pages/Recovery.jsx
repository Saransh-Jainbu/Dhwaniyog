import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

const Recovery = () => (
  <AuthLayout title="Check your email" subtitle="If that address belongs to an account, a reset link is on its way. It may take a minute to arrive.">
    <Link to="/studentlogin" className="t-btn-dark w-full">Back to sign in</Link>
  </AuthLayout>
);
export default Recovery;
