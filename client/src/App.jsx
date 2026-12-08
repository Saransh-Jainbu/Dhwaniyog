import { Component, Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import "./index.css";

// Auth-dependent pages are lazy so the landing page works before Neon Auth is configured.
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Reset = lazy(() => import("./pages/Reset"));
const Verify = lazy(() => import("./pages/Verify"));
const Logout = lazy(() => import("./pages/Logout"));
const Contact = lazy(() => import("./pages/Contact"));
const RequireAuth = lazy(() => import("./components/RequireAuth"));
const RoleGate = lazy(() => import("./components/RoleGate"));
const RoleHome = lazy(() => import("./components/RoleHome"));
const TherapistPatients = lazy(() => import("./pages/therapist/Patients"));
const TherapistCase = lazy(() => import("./pages/therapist/PatientCase"));
const SupervisorPatients = lazy(() => import("./pages/supervisor/Patients"));
const SupervisorCase = lazy(() => import("./pages/supervisor/PatientCase"));
const AddPatient = lazy(() => import("./pages/supervisor/AddPatient"));
const Settings = lazy(() => import("./pages/supervisor/Settings"));

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-screen grid place-items-center bg-[#EFE6D2] p-8">
        <div className="max-w-lg">
          <h1 className="text-4xl font-medium">Something went wrong</h1>
          <p className="mt-4 text-[#1A1612]/70">{this.state.error.message}</p>
          <a href="/" className="t-btn-dark mt-8">Home</a>
        </div>
      </div>
    );
  }
}

export default function App() {
  return (
    <Router>
      <ErrorBoundary>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/studentlogin" element={<Navigate to="/login" replace />} />
            <Route path="/therapistlogin" element={<Navigate to="/login" replace />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgotpassword" element={<Reset />} />
            <Route path="/recovery" element={<Navigate to="/forgotpassword" replace />} />
            <Route path="/verify" element={<Verify />} />
            <Route path="/logout" element={<Logout />} />
            <Route path="/contact" element={<Contact />} />
            <Route element={<RequireAuth />}>
              <Route path="/app" element={<RoleHome />} />
              <Route element={<RoleGate role="therapist" />}>
                <Route path="/therapist" element={<TherapistPatients />} />
                <Route path="/therapist/patients/:id" element={<TherapistCase />} />
              </Route>
              <Route element={<RoleGate role="supervisor" />}>
                <Route path="/supervisor" element={<SupervisorPatients />} />
                <Route path="/supervisor/patients/new" element={<AddPatient />} />
                <Route path="/supervisor/patients/:id" element={<SupervisorCase />} />
                <Route path="/supervisor/settings" element={<Settings />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Router>
  );
}
