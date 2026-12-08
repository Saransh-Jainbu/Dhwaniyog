import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, Search } from "lucide-react";
import api from "../lib/api";
import { fullName } from "../lib/patients";
import { fileUrl } from "../config";
import { Initials, Stat, Empty } from "./AppShell";

const TABS = [["all", "All"], ["pending", "Pending"], ["completed", "Completed"]];
const REVIEW_TAB = ["review", "Needs review"];
const SORTS = {
  recent: ["Recently active", (a, b) => new Date(b.lastActivityAt) - new Date(a.lastActivityAt)],
  name: ["Name", (a, b) => fullName(a).localeCompare(fullName(b))],
  sessions: ["Most sessions", (a, b) => b.sessions - a.sessions],
};
const inTab = (p, tab) => tab === "all" || (tab === "review" ? p.pendingReviews > 0 : p.status === tab);
const isImage = (path) => /\.(jpe?g|png|webp)$/i.test(path);

export const RefreshButton = ({ onClick }) => (
  <button onClick={onClick} className="t-btn-ghost" aria-label="Refresh"><RefreshCw size={16} aria-hidden /> Refresh</button>
);

// `reviewer`: supervisors get a "Needs review" tab and "to review" badges; therapists see "awaiting review".
export default function PatientList({ patients, loading, basePath, showTherapist, reviewer, emptyText }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("recent");
  const [categories, setCategories] = useState([]);
  const searchRef = useRef(null);

  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data)).catch(() => {}); }, []);

  // Press "/" anywhere (outside a text field) to jump to search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tabs = reviewer ? [...TABS, REVIEW_TAB] : TABS;
  const matching = patients.filter((p) =>
    fullName(p).toLowerCase().includes(query.trim().toLowerCase()) && (!category || p.category === category));
  const shown = matching.filter((p) => inTab(p, tab)).sort(SORTS[sort][1]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-4 mb-8">
        <div className="flex border border-[#1A1612]/60" role="tablist">
          {tabs.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`px-4 py-2.5 text-sm font-semibold transition-colors ${tab === k ? "bg-[#12100E] text-[#EFE6D2]" : "hover:bg-[#1A1612]/10"}`}>
              {l} <span className="ml-1 opacity-60 tabular-nums">{matching.filter((p) => inTab(p, k)).length}</span>
            </button>
          ))}
        </div>
        {categories.length > 0 && (
          <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="t-input w-auto">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c._id}>{c.name}</option>)}
          </select>
        )}
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="t-input w-auto">
          {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>Sort: {label}</option>)}
        </select>
        <div className="relative w-full sm:w-72 sm:ml-auto">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1612]/50" aria-hidden />
          <input ref={searchRef} className="t-input pl-11 pr-10" placeholder="Search by name" aria-label="Search by name"
            value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQuery("")} />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 border border-[#1A1612]/30 px-1.5 text-xs text-[#1A1612]/50" aria-hidden>/</kbd>
        </div>
      </div>

      {loading ? <Empty>Loading patients…</Empty>
        : patients.length === 0 ? <Empty>{emptyText}</Empty>
        : shown.length === 0 ? <Empty>No patients match.</Empty> : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((p) => {
            const photo = p.documents?.find(isImage);
            return (
              <article key={p._id} className="t-card p-6 flex flex-col">
                <div className="flex items-center gap-4">
                  {photo ? <img src={fileUrl(photo)} alt="" className="h-14 w-14 object-cover" /> : <Initials name={fullName(p)} />}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-2xl font-medium leading-tight truncate">{fullName(p)}</h3>
                    <p className="text-sm text-[#1A1612]/60 truncate">{p.category || "Uncategorised"}</p>
                  </div>
                  {p.pendingReviews > 0 && (
                    <span className={`shrink-0 self-start px-2 py-1 text-xs font-bold ${reviewer ? "bg-[#F0A12B] text-[#12100E]" : "border border-[#1A1612]/40"}`}>
                      {p.pendingReviews} {reviewer ? "to review" : "awaiting review"}
                    </span>
                  )}
                </div>
                <div className="mt-6 grid grid-cols-3 border-t border-[#1A1612]/25 pt-4 text-sm">
                  <Stat label="Sessions" value={p.sessions} />
                  <Stat label="Status" value={<span className="capitalize">{p.status}</span>} />
                  {showTherapist
                    ? <Stat label="Therapist" value={p.therapist?.name || "Unassigned"} />
                    : <Stat label="Supervisor" value={p.supervisor?.name} />}
                </div>
                <Link to={`${basePath}/${p._id}`} className="t-btn-dark mt-6 self-start">Open case</Link>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
