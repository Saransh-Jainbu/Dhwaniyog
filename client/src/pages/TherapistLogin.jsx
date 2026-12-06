import LoginForm from "../components/LoginForm";

const StuLogin = () => (
  <LoginForm role="Supervisor" redirect="/therapistdashboard" switchTo="/studentlogin" switchLabel="Therapist sign in →" />
);
export default StuLogin;
