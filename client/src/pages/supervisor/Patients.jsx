import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import AppShell from "../../components/AppShell";
import PatientList, { RefreshButton } from "../../components/PatientList";
import { usePatients } from "../../lib/patients";

export default function SupervisorPatients() {
  const { patients, loading, load } = usePatients();
  return (
    <AppShell kicker="Supervisor workspace" title="Patients"
      actions={<>
        <RefreshButton onClick={load} />
        <Link to="/supervisor/patients/new" className="t-btn"><Plus size={18} aria-hidden /> New patient</Link>
      </>}>
      <PatientList patients={patients} loading={loading} basePath="/supervisor/patients" showTherapist reviewer
        emptyText="No patients yet. Add the first one with “New patient”." />
    </AppShell>
  );
}
