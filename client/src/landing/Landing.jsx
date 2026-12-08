import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Lenis from "lenis";
import * as Accordion from "@radix-ui/react-accordion";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import ChladniPlate from "./ChladniPlate";

const serif = "font-['Fraunces',serif]";

const STEPS = [
  ["Allocation", "A new patient is assigned to a therapist who has room in their caseload."],
  ["Therapy plan", "The therapist writes goals and activities, and attaches supporting files."],
  ["Supervisor review", "The supervisor reads the plan and sends comments back before therapy goes further."],
  ["Progress report", "After at least ten sessions, the therapist writes up how the patient is doing."],
  ["Evaluation", "The supervisor evaluates the report and gives feedback on it."],
  ["Clinical rating", "The supervisor rates how the therapist handled the case overall."],
  ["Continue or close", "The cycle repeats until the case is resolved or discontinued."],
];

const FAQ = [
  ["Who can open patient records?", "Only people who have signed in. Every request to the server is checked against the sign-in, and uploads are limited to images and PDFs."],
  ["Do therapists and supervisors see the same things?", "Everyone uses the same sign-in, and the server decides what you can open. Therapists only see the patients assigned to them and write plans and goals; supervisors see every case, review, rate and manage staff."],
  ["What can be attached to a therapy plan?", "Images and PDFs, up to 5 MB each. Anything else is rejected when it is uploaded."],
  ["What happens when a case ends?", "A case continues through plan, review, report and rating until it is marked resolved or discontinued."],
];

const MARQUEE = ["Allocate", "Plan", "Review", "Report", "Evaluate", "Rate"];

function Button({ to, variant = "solid", children }) {
  const base = "group inline-flex items-center gap-2 px-7 py-4 text-[15px] font-semibold transition-all duration-200 ";
  const styles = {
    solid: "bg-[#F0A12B] text-[#12100E] hover:bg-[#EFE6D2]",
    ghost: "border border-[#EFE6D2]/50 text-[#EFE6D2] hover:bg-[#EFE6D2] hover:text-[#12100E]",
  };
  return (
    <Link to={to} className={base + styles[variant]}>
      {children}
      <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
    </Link>
  );
}

function CaseWindow() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 14, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 60, 0]);
  const done = ["Allocated to Therapist A", "Therapy plan submitted", "Supervisor review returned"];
  return (
    <div ref={ref} style={{ perspective: 1400 }}>
      <motion.div style={{ rotateX: rotate, y, transformOrigin: "50% 100%" }}
        className="mx-auto max-w-5xl bg-[#EFE6D2] text-[#1A1612] shadow-[0_40px_120px_-30px_rgba(240,161,43,.35)]">
        <div className="flex items-center justify-between border-b border-[#1A1612]/20 px-5 py-3 text-xs font-medium tracking-wide">
          <span>DHWANIयोग · Therapist workspace</span>
          <span className="text-[#1A1612]/55">Sample data</span>
        </div>
        <div className="grid md:grid-cols-[15rem_1fr]">
          <aside className="border-b md:border-b-0 md:border-r border-[#1A1612]/20 p-5 text-sm">
            <p className="text-xs uppercase tracking-widest text-[#1A1612]/55">My patients</p>
            <ul className="mt-3 space-y-1">
              {[["Patient A", "Review returned", true], ["Patient B", "Plan due", false], ["Patient C", "Session 4 of 10", false]].map(([n, s, on]) => (
                <li key={n} className={`px-3 py-2.5 ${on ? "bg-[#1A1612] text-[#EFE6D2]" : ""}`}>
                  <div className="font-semibold">{n}</div>
                  <div className={`text-xs ${on ? "text-[#EFE6D2]/70" : "text-[#1A1612]/55"}`}>{s}</div>
                </li>
              ))}
            </ul>
          </aside>
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className={`${serif} text-3xl font-medium tracking-tight`}>Patient A</h3>
                <p className="mt-1 text-sm text-[#1A1612]/60">Articulation therapy · Therapist A · Supervisor B</p>
              </div>
              <span className="bg-[#F0A12B] px-3 py-1 text-xs font-bold uppercase tracking-wider">Active</span>
            </div>

            <div className="mt-7">
              <div className="flex justify-between text-sm"><span className="font-semibold">Sessions toward first report</span><span className="tabular-nums">7 / 10</span></div>
              <div className="mt-2 h-2 bg-[#1A1612]/15"><div className="h-full w-[70%] bg-[#1A1612]" /></div>
            </div>

            <ul className="mt-7 space-y-3 text-sm">
              {done.map((d) => (
                <li key={d} className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center bg-[#1A1612] text-[#EFE6D2]"><Check size={13} strokeWidth={3} aria-hidden /></span>{d}</li>
              ))}
              <li className="flex items-center gap-3 text-[#1A1612]/55"><span className="h-5 w-5 border border-[#1A1612]/40" />Progress report · after session 10</li>
            </ul>

            <blockquote className="mt-7 border-l-4 border-[#F0A12B] bg-[#1A1612]/[0.06] px-4 py-3 text-sm leading-relaxed">
              <span className="block text-xs font-semibold uppercase tracking-widest text-[#1A1612]/55">Supervisor comment</span>
              Goal 2 is clear. Add a home-practice activity before the next block of sessions.
            </blockquote>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Workflow() {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <section id="workflow" className="bg-[#EFE6D2] text-[#1A1612]">
      <div className="mx-auto max-w-6xl px-6 grid lg:grid-cols-2 gap-x-16">
        <div className="hidden lg:flex sticky top-0 h-screen flex-col justify-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1A1612]/60">How a case moves</p>
          <div className={`${serif} mt-4 text-[17rem] leading-[0.8] font-medium tracking-tighter tabular-nums`} aria-hidden>
            <motion.span key={active} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="inline-block text-[#D9861A]">
              {String(active + 1).padStart(2, "0")}
            </motion.span>
          </div>
          <p className={`${serif} mt-6 text-4xl`}>{STEPS[active][0]}</p>
        </div>
        <div className="py-20 lg:py-0">
          <h2 className={`${serif} lg:hidden text-4xl font-medium tracking-tight mb-10`}>How a case moves</h2>
          {STEPS.map(([t, d], i) => (
            <div key={t} ref={(el) => (refs.current[i] = el)} data-i={i}
              className="lg:min-h-[80vh] flex items-center border-t border-[#1A1612]/25 lg:border-0 py-8 lg:py-0">
              <div className={`transition-opacity duration-300 ${active === i ? "lg:opacity-100" : "lg:opacity-35"}`}>
                <span className="lg:hidden text-[#D9861A] font-semibold">{String(i + 1).padStart(2, "0")}</span>
                <h3 className={`${serif} text-3xl lg:text-4xl font-medium tracking-tight`}>{t}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed text-[#1A1612]/75">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Landing() {
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ lerp: 0.1 });
    let raf;
    const tick = (t) => { lenis.raf(t); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, [reduce]);

  const rise = (d = 0) => reduce ? {} : {
    initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: d, ease: [0.2, 0.7, 0.2, 1] },
  };

  return (
    <div className="bg-[#12100E] text-[#EFE6D2] font-['Public_Sans',sans-serif] antialiased selection:bg-[#F0A12B] selection:text-[#12100E] overflow-x-clip">
      <header className={`fixed inset-x-0 top-0 z-50 text-[#EFE6D2] transition-colors duration-300 ${scrolled ? "bg-[#12100E] border-b border-[#EFE6D2]/20" : ""}`}>
        <div className="mx-auto max-w-7xl px-6 py-5 flex items-center justify-between">
          <Link to="/" className={`${serif} text-2xl font-semibold tracking-tight`}>
            Dhwani<span className="font-['Noto_Serif_Devanagari',serif]">योग</span>
          </Link>
          <nav className="flex items-center gap-8 text-[15px] font-medium">
            <a href="#workflow" className="hidden sm:inline hover:underline underline-offset-4">How it works</a>
            <Link to="/contact" className="hidden sm:inline hover:underline underline-offset-4">Contact</Link>
            <Link to="/login" className="border border-[#EFE6D2] px-4 py-1.5 hover:bg-[#EFE6D2] hover:text-[#12100E] transition">Sign in</Link>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="relative h-[100svh] min-h-[640px]">
        <div className="absolute inset-0"><ChladniPlate /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#12100E] via-[#12100E]/85 to-transparent lg:via-[#12100E]/60 lg:to-transparent max-lg:bg-[#12100E]/35" />
        <div className="relative z-10 mx-auto max-w-7xl h-full px-6 flex flex-col justify-center">
          <motion.p {...rise(0)} className="text-xs font-semibold uppercase tracking-[0.25em] text-[#F0A12B]">
            Speech-language therapy practice software
          </motion.p>
          <motion.h1 {...rise(0.1)} className={`${serif} mt-6 max-w-4xl font-medium leading-[0.95] tracking-[-0.035em] text-[clamp(3.4rem,9.5vw,9rem)]`}>
            Every voice, <em className="font-normal italic text-[#F0A12B]">on the record.</em>
          </motion.h1>
          <motion.p {...rise(0.25)} className="mt-8 max-w-xl text-lg leading-relaxed text-[#EFE6D2]/80">
            Too many patients, too few supervisors: plans wait for review and reports go missing.
            Dhwaniyog carries a case from first assignment to final rating in one shared record.
          </motion.p>
          <motion.div {...rise(0.4)} className="mt-10 flex flex-wrap gap-3">
            <Button to="/login">Sign in</Button>
            <Button to="/signup" variant="ghost">Create account</Button>
          </motion.div>
        </div>
        <div className="absolute bottom-6 left-6 z-10 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-[#EFE6D2]/60">
          <span className="block h-px w-10 bg-[#EFE6D2]/50" /> Scroll
        </div>
        <p className="absolute bottom-6 right-6 z-10 hidden lg:block text-xs text-[#EFE6D2]/55">
          Live Chladni figure · move your cursor across the plate
        </p>
      </section>

      {/* MARQUEE */}
      <div className="bg-[#F0A12B] text-[#12100E] overflow-hidden border-y border-[#12100E]" aria-hidden>
        <div className="marquee flex w-max whitespace-nowrap py-5">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i} className={`${serif} text-5xl md:text-6xl italic font-medium px-8 flex items-center gap-16`}>
              {w}<span className="not-italic text-3xl">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* PRODUCT */}
      <section className="mx-auto max-w-7xl px-6 pt-32 pb-40">
        <div className="max-w-3xl">
          <h2 className={`${serif} text-5xl md:text-7xl font-medium leading-[0.98] tracking-[-0.03em]`}>
            The whole case,<br />on one screen.
          </h2>
          <p className="mt-6 max-w-xl text-lg text-[#EFE6D2]/75 leading-relaxed">
            Where the plan stands, what the supervisor said, and how many sessions remain before the next report.
          </p>
        </div>
        <div className="mt-16"><CaseWindow /></div>
      </section>

      <Workflow />

      {/* ROLES */}
      <section className="mx-auto max-w-7xl px-6 py-32">
        <h2 className={`${serif} text-5xl md:text-7xl font-medium leading-[0.98] tracking-[-0.03em] max-w-3xl`}>Pick your side of the desk.</h2>
        <div className="mt-14 grid md:grid-cols-2 gap-px bg-[#EFE6D2]/25 border border-[#EFE6D2]/25">
          {[
            ["Therapist", "/login", "Open your patients, write plans with goals and activities, attach files, and read what your supervisor said."],
            ["Supervisor", "/login", "Review plans and reports as they arrive, give feedback, and keep ratings next to the case they belong to."],
          ].map(([h, to, t]) => (
            <Link key={h} to={to} className="group bg-[#12100E] p-10 md:p-14 min-h-[22rem] flex flex-col justify-between hover:bg-[#F0A12B] hover:text-[#12100E] transition-colors duration-300">
              <div>
                <h3 className={`${serif} text-5xl md:text-6xl font-medium tracking-tight`}>{h}</h3>
                <p className="mt-5 max-w-sm text-lg leading-relaxed opacity-75">{t}</p>
              </div>
              <span className="mt-10 inline-flex items-center gap-2 font-semibold">Sign in <ArrowUpRight className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#EFE6D2] text-[#1A1612]">
        <div className="mx-auto max-w-6xl px-6 py-28 grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <h2 className={`${serif} text-5xl font-medium tracking-[-0.025em] leading-tight`}>Questions clinics ask.</h2>
          <Accordion.Root type="single" collapsible className="border-t border-[#1A1612]/40">
            {FAQ.map(([q, a]) => (
              <Accordion.Item key={q} value={q} className="border-b border-[#1A1612]/40">
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-left text-xl font-medium hover:text-[#B5690A] focus-visible:outline-2 focus-visible:outline-[#B5690A]">
                    {q}
                    <Plus size={22} className="shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-45" aria-hidden />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="faq-content overflow-hidden">
                  <p className="pb-7 pr-10 leading-relaxed text-[#1A1612]/75">{a}</p>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="px-6 pt-16 overflow-hidden">
        <div className="mx-auto max-w-7xl flex flex-wrap justify-between gap-6 text-sm text-[#EFE6D2]/65">
          <span>Clinical services for speech-language therapy.</span>
          <span className="flex gap-6">
            <Link to="/login" className="hover:text-[#F0A12B]">Sign in</Link>
            <Link to="/signup" className="hover:text-[#F0A12B]">Create account</Link>
            <Link to="/contact" className="hover:text-[#F0A12B]">Contact</Link>
          </span>
        </div>
        <div className={`${serif} mt-10 text-center font-semibold leading-[0.8] tracking-[-0.04em] text-[21vw] text-[#EFE6D2] select-none translate-y-[0.12em]`} aria-hidden>
          Dhwani<span className="font-['Noto_Serif_Devanagari',serif] text-[#F0A12B]">योग</span>
        </div>
      </footer>
    </div>
  );
}
