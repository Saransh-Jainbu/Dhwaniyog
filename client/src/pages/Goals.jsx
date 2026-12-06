import AppShell from "../components/AppShell";

export default function Goals() {
  return (
    <AppShell role="supervisor" kicker="Review" title="Goals">
      <div className="max-w-3xl space-y-6">
        {["Progress", "Expectation"].map((a) => (
          <section key={a} className="t-card p-6">
            <h2 className="text-2xl font-medium">{a}</h2>
            <p className="mt-2 text-[#1A1612]/60">Not added yet.</p>
          </section>
        ))}
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4 pt-4">
          <div>
            <label htmlFor="feedback" className="t-label">Feedback</label>
            <textarea id="feedback" className="t-input h-32" placeholder="Write your feedback" />
          </div>
          <div className="max-w-[12rem]">
            <label htmlFor="rating" className="t-label">Evaluate (1–10)</label>
            <select id="rating" defaultValue="" className="t-input">
              <option value="" disabled>Select</option>
              {[...Array(10)].map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
            </select>
          </div>
          <button type="submit" className="t-btn-dark">Submit</button>
        </form>
      </div>
    </AppShell>
  );
}
