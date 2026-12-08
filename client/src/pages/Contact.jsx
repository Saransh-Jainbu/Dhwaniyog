import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

const Contact = () => (
  <AuthLayout title="Contact" subtitle="A supervisor adds your email to the staff list. Then create your account with that email and verify it. Forgot your password? Reset it from the sign-in page.">
    <div className="flex flex-wrap gap-3">
      <Link to="/login" className="t-btn-dark">Sign in</Link>
      <Link to="/" className="t-btn-ghost">Home</Link>
    </div>
  </AuthLayout>
);
export default Contact;
