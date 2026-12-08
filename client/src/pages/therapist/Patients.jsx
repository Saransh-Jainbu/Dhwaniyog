import AppShell from "../../components/AppShell";
import PatientList, { RefreshButton } from "../../components/PatientList";
import { usePatients } from "../../lib/patients";

export default function TherapistPatients() {
  const { patients, loading, load } = usePatients();
  return (
    <AppShell kicker="Therapist workspace" title="My patients" actions={<RefreshButton onClick={load} />}>
      <PatientList patients={patients} loading={loading} basePath="/therapist/patients"
        emptyText="No patients are assigned to you yet. A supervisor assigns cases." />
    </AppShell>
  );
}
