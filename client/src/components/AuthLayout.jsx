import { Link } from "react-router-dom";
import ChladniPlate from "../landing/ChladniPlate";

// Split screen: live Chladni plate on the left, form on the right.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_1fr] bg-[#EFE6D2]">
      <div className="relative hidden lg:block bg-[#12100E]">
        <div className="absolute inset-0"><ChladniPlate /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#12100E] via-transparent to-[#12100E]/40" />
        <Link to="/" className="absolute left-10 top-8 font-['Fraunces',serif] text-3xl font-semibold text-[#EFE6D2] tracking-tight">
          Dhwani<span className="font-['Noto_Serif_Devanagari',serif] text-[#F0A12B]">योग</span>
        </Link>
        <p className="absolute left-10 bottom-10 max-w-sm font-['Fraunces',serif] text-3xl leading-tight text-[#EFE6D2]">
          Every voice, <em className="text-[#F0A12B]">on the record.</em>
        </p>
      </div>
      <div className="flex flex-col justify-center px-6 py-12 sm:px-16">
        <Link to="/" className="lg:hidden mb-10 font-['Fraunces',serif] text-2xl font-semibold tracking-tight">
          Dhwani<span className="font-['Noto_Serif_Devanagari',serif] text-[#B5690A]">योग</span>
        </Link>
        <div className="w-full max-w-md">
          <h1 className="text-5xl font-medium leading-none">{title}</h1>
          {subtitle && <p className="mt-4 text-[#1A1612]/70 leading-relaxed">{subtitle}</p>}
          <div className="mt-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
