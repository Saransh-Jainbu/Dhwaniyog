import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { Pencil, Trash2 } from "lucide-react";
import api, { errMsg } from "../../lib/api";
import AppShell, { Empty } from "../../components/AppShell";

function useList(path) {
  const [items, setItems] = useState(null);
  const load = useCallback(() => {
    api.get(path).then((r) => setItems(r.data)).catch((e) => { toast.error(errMsg(e, "Could not load")); setItems([]); });
  }, [path]);
  useEffect(() => { load(); }, [load]);
  const remove = async (id, label) => {
    if (!window.confirm(`Remove ${label}?`)) return;
    try { await api.delete(`${path}/${id}`); load(); toast.success(`${label} removed`); }
    catch (e) { toast.error(errMsg(e, "Could not remove")); }
  };
  return { items, load, remove };
}

const RemoveButton = ({ onClick, label }) => (
  <button onClick={onClick} aria-label={`Remove ${label}`} className="p-2 hover:bg-[#12100E] hover:text-[#EFE6D2]"><Trash2 size={16} /></button>
);

function StaffRow({ s, isMe, onSaved, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: s.name, role: s.role });
  const save = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/staff/${s._id}`, isMe ? { name: form.name } : form);
      setEditing(false); onSaved(); toast.success("Saved");
    } catch (err) { toast.error(errMsg(err, "Could not save")); }
  };
  if (editing) return (
    <li className="py-3">
      <form onSubmit={save} className="flex flex-wrap items-center gap-3">
        <input aria-label="Name" required className="t-input flex-1 min-w-[10rem]" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select aria-label="Role" disabled={isMe} className="t-input w-auto" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="therapist">Therapist</option><option value="supervisor">Supervisor</option>
        </select>
        <button type="submit" className="t-btn-dark">Save</button>
        <button type="button" onClick={() => { setForm({ name: s.name, role: s.role }); setEditing(false); }} className="t-btn-ghost">Cancel</button>
      </form>
    </li>
  );
  return (
    <li className="flex items-center gap-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-semibold truncate">{s.name}{isMe && <span className="ml-2 text-xs font-normal text-[#1A1612]/50">(you)</span>}</p>
        <p className="text-sm text-[#1A1612]/60 truncate">{s.email}</p>
      </div>
      <span className="t-chip">{s.role}</span>
      <button onClick={() => setEditing(true)} aria-label={`Edit ${s.name}`} className="p-2 hover:bg-[#12100E] hover:text-[#EFE6D2]"><Pencil size={16} /></button>
      {isMe ? <span className="w-8" /> : <RemoveButton label={s.name} onClick={onRemove} />}
    </li>
  );
}

function StaffPanel() {
  const me = useOutletContext();
  const { items, load, remove } = useList("/staff");
  const [form, setForm] = useState({ name: "", email: "", role: "therapist" });
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const add = async (e) => {
    e.preventDefault();
    try { await api.post("/staff", form); setForm({ name: "", email: "", role: form.role }); load(); toast.success("Staff member added"); }
    catch (err) { toast.error(errMsg(err, "Could not add staff member")); }
  };
  return (
    <section>
      <h2 className="text-3xl font-medium border-b border-[#1A1612] pb-3 mb-4">Staff</h2>
      <p className="mb-6 text-[#1A1612]/70">Add someone’s email here, then they create an account with that email on the sign-up page.</p>
      <form onSubmit={add} className="t-card p-5 grid gap-4 sm:grid-cols-[1fr_1fr_9rem_auto] items-end mb-6">
        <div><label htmlFor="s-name" className="t-label">Name</label><input id="s-name" name="name" required className="t-input" value={form.name} onChange={set} /></div>
        <div><label htmlFor="s-email" className="t-label">Email</label><input id="s-email" name="email" type="email" required className="t-input" value={form.email} onChange={set} /></div>
        <div>
          <label htmlFor="s-role" className="t-label">Role</label>
          <select id="s-role" name="role" className="t-input" value={form.role} onChange={set}>
            <option value="therapist">Therapist</option><option value="supervisor">Supervisor</option>
          </select>
        </div>
        <button type="submit" className="t-btn-dark">Add</button>
      </form>
      {!items ? <Empty>Loading…</Empty> : (
        <ul className="divide-y divide-[#1A1612]/20 border-y border-[#1A1612]/20">
          {items.map((s) => (
            <StaffRow key={s._id} s={s} isMe={s._id === me._id} onSaved={load} onRemove={() => remove(s._id, s.name)} />
          ))}
        </ul>
      )}
    </section>
  );
}

function CategoryPanel() {
  const { items, load, remove } = useList("/categories");
  const [name, setName] = useState("");
  const add = async (e) => {
    e.preventDefault();
    try { await api.post("/categories", { name }); setName(""); load(); }
    catch (err) { toast.error(errMsg(err, "Could not add category")); }
  };
  return (
    <section>
      <h2 className="text-3xl font-medium border-b border-[#1A1612] pb-3 mb-4">Categories</h2>
      <p className="mb-6 text-[#1A1612]/70">Used to classify patients and filter the patient list.</p>
      <form onSubmit={add} className="t-card p-5 flex gap-4 items-end mb-6">
        <div className="flex-1"><label htmlFor="c-name" className="t-label">New category</label><input id="c-name" required className="t-input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <button type="submit" className="t-btn-dark">Add</button>
      </form>
      {!items ? <Empty>Loading…</Empty> : items.length === 0 ? <Empty>No categories yet.</Empty> : (
        <ul className="divide-y divide-[#1A1612]/20 border-y border-[#1A1612]/20">
          {items.map((c) => (
            <li key={c._id} className="flex items-center justify-between py-2">
              <span>{c.name}</span>
              <RemoveButton label={c.name} onClick={() => remove(c._id, c.name)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Settings() {
  return (
    <AppShell kicker="Clinic setup" title="Staff & categories">
      <div className="grid gap-16 xl:grid-cols-[3fr_2fr] max-w-6xl">
        <StaffPanel />
        <CategoryPanel />
      </div>
    </AppShell>
  );
}
