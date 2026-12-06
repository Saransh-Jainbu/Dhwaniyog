import LoginForm from "../components/LoginForm";

const Login = () => (
  <LoginForm role="Therapist" redirect="/studentdashboard" switchTo="/therapistlogin" switchLabel="Supervisor sign in →" />
);
export default Login;
