import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
const AddPatient = lazy(() => import("./pages/AddPatient"));  
import Home from "./pages/Home";
import "./index.css";
const Login = lazy(() => import("./pages/StudentLogin"));
const StuLogin = lazy(() => import("./pages/TherapistLogin"));
const Reset = lazy(() => import("./pages/Reset"));
const Recovery = lazy(() => import("./pages/Recovery"));
const TherapistDashboard = lazy(() => import("./pages/TherapistDashboard"));
const ActivityPlans = lazy(() => import("./pages/ActivityPlans"));
const Goals = lazy(() => import("./pages/Goals"));
const StudentDashboard = lazy(() => import("./pages/StudentDashboard"));
const StudentGoals = lazy(() => import("./pages/StudentGoals"));
const StudentActivityPlans = lazy(() => import("./pages/StudentActivityPlans"));
const ViewPatient = lazy(() => import("./pages/ViewPatient"));
const Logout = lazy(() => import("./pages/Logout"));
const RequireAuth = lazy(() => import("./components/RequireAuth"));
const Contact = lazy(() => import("./pages/Contact"));

function App() {
  return (
    <Router>
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/studentlogin" element={<Login/>} />
        <Route path="/therapistlogin" element={<StuLogin/>} />
        <Route path="/forgotpassword" element={<Reset/>} />
        <Route path="/recovery" element={<Recovery/>} />
        <Route element={<RequireAuth />}>
          <Route path="/addpatient" element={<AddPatient/>} />
          <Route path="/studentdashboard" element={<StudentDashboard/>} />
          <Route path="/therapistdashboard" element={<TherapistDashboard/>} />
          <Route path="/activityplans" element={<ActivityPlans/>} />
          <Route path="/goals" element={<Goals/>} />
          <Route path="/studentgoals" element={<StudentGoals/>} />
          <Route path="/studentactivityplans" element={<StudentActivityPlans/>} />
          <Route path="/viewpatient/:id" element={<ViewPatient />} />
        </Route>
        <Route path="/logout" element={<Logout/>} />
        <Route path="/contact" element={<Contact/>} />
      </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
