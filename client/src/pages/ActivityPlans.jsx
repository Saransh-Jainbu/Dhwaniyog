import AppShell from "../components/AppShell";

export default function ActivityPlans() {
  return (
    <AppShell role="supervisor" kicker="Review" title="Activity plans">
      <div className="max-w-3xl space-y-6">
        {["Activity 1", "Activity 2"].map((a) => (
          <section key={a} className="t-card p-6">
            <h2 className="text-2xl font-medium">{a}</h2>
            <p className="mt-2 text-[#1A1612]/60">Not added yet.</p>
          </section>
        ))}
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4 pt-4">
          <label htmlFor="remarks" className="t-label">Suggestions / remarks</label>
          <textarea id="remarks" className="t-input h-32" placeholder="Write your feedback for the therapist" />
          <button type="submit" className="t-btn-dark">Submit</button>
        </form>
      </div>
    </AppShell>
  );
}
