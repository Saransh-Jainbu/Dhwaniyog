import { Link } from "react-router-dom";

export const Field = ({ label, id, children }) => (
  <div><label htmlFor={id} className="t-label">{label}</label>{children}</div>
);

const SetupHint = ({ list, what }) => list.length === 0 && (
  <p className="mt-2 text-sm text-[#1A1612]/60">No {what} yet. <Link to="/supervisor/settings" className="underline">Add some</Link>.</p>
);

// Patient detail inputs shared by "Add patient" and "Edit details". Pass `therapists` to show assignment.
export default function PatientFields({ form, set, categories, therapists }) {
  // Keep a category that was since removed from the list selectable for existing patients
  const categoryNames = categories.map((c) => c.name);
  if (form.category && !categoryNames.includes(form.category)) categoryNames.unshift(form.category);
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="First name" id="firstName"><input id="firstName" name="firstName" required className="t-input" value={form.firstName} onChange={set} /></Field>
        <Field label="Last name" id="lastName"><input id="lastName" name="lastName" required className="t-input" value={form.lastName} onChange={set} /></Field>
        <Field label="Gender" id="gender">
          <select id="gender" name="gender" className="t-input" value={form.gender} onChange={set}>
            <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>
          </select>
        </Field>
        <Field label="Age" id="age"><input id="age" name="age" type="number" min="0" max="130" className="t-input" value={form.age} onChange={set} /></Field>
        <Field label="Email" id="email"><input id="email" name="email" type="email" className="t-input" value={form.email} onChange={set} /></Field>
        <Field label="Contact number" id="contactNumber"><input id="contactNumber" name="contactNumber" type="tel" className="t-input" value={form.contactNumber} onChange={set} /></Field>
      </div>
      <Field label="Address" id="address"><input id="address" name="address" className="t-input" value={form.address} onChange={set} /></Field>
      <div className="grid gap-6 sm:grid-cols-2">
        {therapists && (
          <Field label="Assign to therapist" id="therapist">
            <select id="therapist" name="therapist" className="t-input" value={form.therapist} onChange={set}>
              <option value="">Unassigned</option>
              {therapists.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
            <SetupHint list={therapists} what="therapists" />
          </Field>
        )}
        <Field label="Category" id="category">
          <select id="category" name="category" className="t-input" value={form.category} onChange={set}>
            <option value="">Select category</option>
            {categoryNames.map((n) => <option key={n}>{n}</option>)}
          </select>
          <SetupHint list={categories} what="categories" />
        </Field>
      </div>
      <Field label="Problem" id="problem"><textarea id="problem" name="problem" className="t-input h-28" value={form.problem} onChange={set} /></Field>
    </>
  );
}
