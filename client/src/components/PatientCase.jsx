import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FileText } from "lucide-react";
import api, { errMsg } from "../lib/api";
import { fileUrl } from "../config";
import AppShell, { Initials, Empty } from "./AppShell";
import { fullName } from "../lib/patients";

const Row = ({ label, value }) => (
  <div className="border-b border-[#1A1612]/25 py-3 grid sm:grid-cols-[10rem_1fr] gap-1">
    <dt className="t-label !mb-0 self-center">{label}</dt>
    <dd className="text-lg">{value || value === 0 ? value : "—"}</dd>
  </div>
);

export const Files = ({ paths }) => paths?.length > 0 && (
  <ul className="mt-3 flex flex-wrap gap-2">
    {paths.map((p, i) => (
      <li key={p}>
        <a href={fileUrl(p)} target="_blank" rel="noreferrer" className="t-chip inline-flex items-center gap-1.5 hover:bg-[#F0A12B]">
          <FileText size={12} aria-hidden /> File {i + 1}
        </a>
      </li>
    ))}
  </ul>
);

export const Section = ({ title, children }) => (
  <section className="mt-12">
    <h2 className="text-3xl font-medium border-b border-[#1A1612] pb-3 mb-6">{title}</h2>
    {children}
  </section>
);

const fetchCase = (id) => Promise.all([
  api.get(`/patients/${id}`), api.get(`/patients/${id}/activities`), api.get(`/patients/${id}/goals`),
]).then(([p, a, g]) => ({ status: "ok", patient: p.data, activities: a.data, goals: g.data }))
  .catch((e) => ({ status: "error", message: errMsg(e, "Could not load this patient.") }));

// Loads a patient plus their activity plans and goals; renders the shell around `children(data)`.
export default function PatientCase({ kicker, actions, children }) {
  const { id } = useParams();
  const [data, setData] = useState({ status: "loading" });

  useEffect(() => { fetchCase(id).then(setData); }, [id]);
  const load = () => fetchCase(id).then(setData);

  const p = data.patient;
  const setPatient = (patient) => setData((d) => ({ ...d, patient }));
  const ctx = { ...data, reload: load, setPatient };

  return (
    <AppShell kicker={kicker} title={p ? fullName(p) : "Patient"} actions={p && actions?.(ctx)}>
      {data.status === "loading" ? <Empty>Loading…</Empty> : data.status === "error" ? <Empty>{data.message}</Empty> : (
        <>
          <div className="t-card p-8 max-w-4xl">
            <div className="flex items-center gap-4 mb-4"><Initials name={fullName(p)} /><span className="t-chip">{p.status}</span></div>
            <dl>
              <Row label="Age" value={p.age} />
              <Row label="Gender" value={p.gender} />
              <Row label="Category" value={p.category} />
              <Row label="Problem" value={p.problem} />
              <Row label="Sessions" value={p.sessions} />
              <Row label="Therapist" value={p.therapist?.name} />
              <Row label="Supervisor" value={p.supervisor?.name} />
              <Row label="Email" value={p.email} />
              <Row label="Contact" value={p.contactNumber} />
              <Row label="Address" value={p.address} />
            </dl>
            <Files paths={p.documents} />
          </div>
          {children(ctx)}
        </>
      )}
    </AppShell>
  );
}
