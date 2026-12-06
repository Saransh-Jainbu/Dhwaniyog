import { NavLink, Link, useNavigate } from "react-router-dom";
import { LayoutGrid, UserPlus, ClipboardList, Target, Eye, LogOut } from "lucide-react";

const NAVS = {
  // "therapist" signs in via /studentlogin, "supervisor" via /therapistlogin
  therapist: [
    ["/studentdashboard", "Patients", LayoutGrid],
    ["/viewpatient", "Patient info", Eye],
    ["/studentactivityplans", "Activity plans", ClipboardList],
    ["/studentgoals", "Goals", Target],
  ],
  supervisor: [
    ["/therapistdashboard", "Patients", LayoutGrid],
    ["/addpatient", "Add patient", UserPlus],
    ["/activityplans", "Activity plans", ClipboardList],
    ["/goals", "Goals", Target],
  ],
};

const item = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-2.5 text-[15px] transition-colors ${
    isActive ? "bg-[#F0A12B] text-[#12100E] font-semibold" : "text-[#EFE6D2]/75 hover:bg-[#EFE6D2]/10 hover:text-[#EFE6D2]"
  }`;

export default function AppShell({ role = "therapist", title, kicker, actions, children }) {
  const navigate = useNavigate();
  const items = NAVS[role].map(([to, label, Icon]) => {
    // "Patient info" needs the selected id
    if (to === "/viewpatient") {
      const id = sessionStorage.getItem("currentStudentId");
      return [id ? `/viewpatient/${id}` : "/studentdashboard", label, Icon];
    }
    return [to, label, Icon];
  });

  return (
    <div className="min-h-screen bg-[#EFE6D2] lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-[#12100E] text-[#EFE6D2] lg:sticky lg:top-0 lg:h-screen flex lg:flex-col justify-between gap-4 p-4 lg:p-6 overflow-x-auto">
        <div className="flex lg:flex-col gap-4 lg:gap-8 items-center lg:items-stretch">
          <Link to="/" className="font-['Fraunces',serif] text-2xl font-semibold tracking-tight shrink-0">
            Dhwani<span className="font-['Noto_Serif_Devanagari',serif] text-[#F0A12B]">योग</span>
          </Link>
          <p className="hidden lg:block text-[11px] uppercase tracking-[0.2em] text-[#EFE6D2]/50 -mb-5">
            {role === "supervisor" ? "Supervisor" : "Therapist"}
          </p>
          <nav className="flex lg:flex-col gap-1">
            {items.map(([to, label, Icon]) => (
              <NavLink key={label} to={to} end className={item}>
                <Icon size={18} aria-hidden /> <span className="whitespace-nowrap">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <button onClick={() => navigate("/logout")} className="flex items-center gap-3 px-4 py-2.5 text-[15px] text-[#EFE6D2]/75 hover:text-[#F0A12B] shrink-0">
          <LogOut size={18} aria-hidden /> Log out
        </button>
      </aside>

      <main className="min-w-0 px-6 py-8 lg:px-12 lg:py-12">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1A1612] pb-6 mb-8">
          <div>
            {kicker && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B5690A]">{kicker}</p>}
            <h1 className="mt-1 text-4xl md:text-5xl font-medium leading-none">{title}</h1>
          </div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </header>
        {children}
      </main>
    </div>
  );
}

export const Initials = ({ name = "" }) => (
  <div className="grid h-14 w-14 place-items-center bg-[#12100E] text-[#F0A12B] font-['Fraunces',serif] text-xl font-semibold">
    {name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "?"}
  </div>
);

export const Stat = ({ label, value }) => (
  <div className="px-3 first:pl-0 border-l first:border-l-0 border-[#1A1612]/25 min-w-0">
    <div className="text-[11px] uppercase tracking-widest text-[#1A1612]/55">{label}</div>
    <div className="mt-1 font-semibold truncate">{value ?? "—"}</div>
  </div>
);

export const Empty = ({ children }) => (
  <div className="border border-dashed border-[#1A1612]/40 p-12 text-center text-[#1A1612]/60">{children}</div>
);
