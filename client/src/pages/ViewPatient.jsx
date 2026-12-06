import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import AppShell, { Initials, Empty } from "../components/AppShell";
import { apiUrl } from "../config";

const Row = ({ label, value }) => (
  <div className="border-b border-[#1A1612]/25 py-4 grid sm:grid-cols-[11rem_1fr] gap-1">
    <dt className="t-label !mb-0 self-center">{label}</dt>
    <dd className="text-lg">{value || "—"}</dd>
  </div>
);

export default function ViewPatient() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${apiUrl}/students/${id}`)
      .then((r) => setPatient(r.data))
      .catch((e) => setError(e.response?.data?.message || "Could not load this patient."))
      .finally(() => setLoading(false));
  }, [id]);

  const name = patient?.Name || patient?.name;
  return (
    <AppShell role="therapist" kicker="Patient info" title={name || "Patient"}>
      {loading ? <Empty>Loading…</Empty> : error ? <Empty>{error}</Empty> : !patient ? <Empty>No patient data found.</Empty> : (
        <div className="t-card p-8 max-w-3xl">
          <div className="flex items-center gap-4 mb-4"><Initials name={name} /><span className="t-chip">{patient.status || "Pending"}</span></div>
          <dl>
            <Row label="Name" value={name} />
            <Row label="Age" value={patient.age} />
            <Row label="Sessions" value={patient.sessions} />
            <Row label="Email" value={patient.email} />
            <Row label="Address" value={patient.address} />
            <Row label="Contact" value={patient.contactNumber} />
            <Row label="Supervisor" value={patient.supervisior} />
          </dl>
        </div>
      )}
    </AppShell>
  );
}
