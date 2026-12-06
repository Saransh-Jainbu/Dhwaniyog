import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Plus, RefreshCw, Search } from "lucide-react";
import AppShell, { Initials, Stat, Empty } from "../components/AppShell";
import { apiUrl } from "../config";

const CATEGORIES = ["Articulation Disorders", "Phonological Disorders", "Voice Disorders", "Aphasia", "Dysarthria",
  "Apraxia of Speech", "Speech Delay", "Cluttering", "Resonance Disorders"];
const TABS = [["all", "All"], ["pending", "Pending"], ["completed", "Completed"]];

export default function TherapistDashboard() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [tab, setTab] = useState("all");

  const fetchAll = () => {
    axios.get(`${apiUrl}/patients`).then((r) => setPatients(r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { fetchAll(); }, []);
  const load = () => { setLoading(true); fetchAll(); };

  const shown = patients.filter((p) => {
    const full = `${p.firstName ?? ""} ${p.lastName ?? ""}`.toLowerCase();
    const status = (p.status || "pending").toLowerCase();
    return full.includes(query.toLowerCase()) && (category === "All" || p.category === category) && (tab === "all" || status === tab);
  });

  return (
    <AppShell role="supervisor" kicker="Supervisor workspace" title="Patients"
      actions={<>
        <button onClick={load} className="t-btn-ghost" aria-label="Refresh"><RefreshCw size={16} aria-hidden /> Refresh</button>
        <button onClick={() => navigate("/addpatient")} className="t-btn"><Plus size={18} aria-hidden /> New patient</button>
      </>}>
      <div className="flex flex-wrap items-center gap-4 mb-8">
        <div className="flex border border-[#1A1612]/60" role="tablist">
          {TABS.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`px-5 py-2.5 text-sm font-semibold transition-colors ${tab === k ? "bg-[#12100E] text-[#EFE6D2]" : "hover:bg-[#1A1612]/10"}`}>{l}</button>
          ))}
        </div>
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="t-input w-auto">
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <div className="relative w-full sm:w-72 sm:ml-auto">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1612]/50" aria-hidden />
          <input className="t-input pl-11" placeholder="Search by name" aria-label="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {loading ? <Empty>Loading patients…</Empty> : shown.length === 0 ? <Empty>No patients match.</Empty> : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((p) => (
            <article key={p._id} className="t-card p-6 flex flex-col">
              <div className="flex items-center gap-4">
                {p.image?.[0]
                  ? <img src={`${apiUrl}${p.image[0]}`} alt="" className="h-14 w-14 object-cover" />
                  : <Initials name={`${p.firstName ?? ""} ${p.lastName ?? ""}`} />}
                <div className="min-w-0">
                  <h3 className="text-2xl font-medium leading-tight truncate">{p.firstName} {p.lastName}</h3>
                  <p className="text-sm text-[#1A1612]/60 truncate">{p.category || "Uncategorised"}</p>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 border-t border-[#1A1612]/25 pt-4 text-sm">
                <Stat label="Sessions" value={p.sessions} />
                <Stat label="Status" value={p.status || "Pending"} />
                <Stat label="Allotted to" value={p.appointTo} />
              </div>
              <button onClick={() => navigate("/activityplans")} className="t-btn-dark mt-6 self-start">View case</button>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
