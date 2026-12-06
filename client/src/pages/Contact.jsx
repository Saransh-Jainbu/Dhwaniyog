import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

const Contact = () => (
  <AuthLayout title="Contact" subtitle="Accounts for therapists and supervisors are created by your clinic. Ask your clinic administrator for access or a password reset.">
    <div className="flex flex-wrap gap-3">
      <Link to="/studentlogin" className="t-btn-dark">Sign in</Link>
      <Link to="/" className="t-btn-ghost">Home</Link>
    </div>
  </AuthLayout>
);
export default Contact;
