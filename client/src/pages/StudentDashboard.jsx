import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { RefreshCw, Search } from "lucide-react";
import AppShell, { Initials, Stat, Empty } from "../components/AppShell";
import { apiUrl } from "../config";

const TABS = [["all", "All"], ["pending", "Pending"], ["completed", "Completed"]];

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");

  const fetchAll = () => {
    axios.get(`${apiUrl}/students`).then((r) => setStudents(r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { fetchAll(); }, []);
  const load = () => { setLoading(true); fetchAll(); };

  const nameOf = (s) => s.Name || s.name || "";
  const shown = students
    .filter((s) => nameOf(s).toLowerCase().includes(query.toLowerCase()))
    .filter((s) => tab === "all" || s.status?.toLowerCase() === tab);

  const open = (id) => {
    sessionStorage.setItem("currentStudentId", id);
    navigate(`/viewpatient/${id}`);
  };

  return (
    <AppShell role="therapist" kicker="Therapist workspace" title="Patients"
      actions={<button onClick={load} className="t-btn-ghost" aria-label="Refresh"><RefreshCw size={16} aria-hidden /> Refresh</button>}>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex border border-[#1A1612]/60" role="tablist">
          {TABS.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`px-5 py-2.5 text-sm font-semibold transition-colors ${tab === k ? "bg-[#12100E] text-[#EFE6D2]" : "hover:bg-[#1A1612]/10"}`}>{l}</button>
          ))}
        </div>
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1612]/50" aria-hidden />
          <input className="t-input pl-11" placeholder="Search by name" aria-label="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {loading ? <Empty>Loading patients…</Empty> : shown.length === 0 ? <Empty>No patients match.</Empty> : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((s) => (
            <article key={s._id} className="t-card p-6 flex flex-col">
              <div className="flex items-center gap-4">
                <Initials name={nameOf(s)} />
                <div className="min-w-0">
                  <h3 className="text-2xl font-medium leading-tight truncate">{nameOf(s)}</h3>
                  <p className="text-sm text-[#1A1612]/60 truncate">{s.email}</p>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 border-t border-[#1A1612]/25 pt-4 text-sm">
                <Stat label="Supervisor" value={s.supervisior} />
                <Stat label="Status" value={s.status} />
                <Stat label="Sessions" value={s.sessions} />
              </div>
              <button onClick={() => open(s._id)} className="t-btn-dark mt-6 self-start">View details</button>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
