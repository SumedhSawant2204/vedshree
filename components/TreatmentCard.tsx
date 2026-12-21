"use client";

import { Stethoscope } from "lucide-react";

export type TreatmentModeValue = "PRESET_PACKAGE" | "CUSTOM";

export interface TreatmentRecord {
  id: string;
  title: string;
  description: string | null;
  code: string | null;
  mode: TreatmentModeValue | string;
  price: number;
  perDaySessionCost?: number | null;
  durationDays: number | null;
}

interface TreatmentCardProps {
  treatment: TreatmentRecord;
  animationDelay?: string;
  headerAction?: React.ReactNode;
}

export default function TreatmentCard({
  treatment,
  animationDelay,
  headerAction,
}: TreatmentCardProps) {
  return (
    <div
      className="group relative bg-white/5 hover:bg-white/10 border border-emerald-500/20 rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-900/20 flex flex-col animate-fade-in-up"
      style={animationDelay ? { animationDelay } : undefined}
    >
      <div className="flex justify-between items-start mb-3 gap-2">
        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-300">
          <Stethoscope className="w-5 h-5" />
        </div>
        <div className="flex items-center gap-2">
          {treatment.durationDays && treatment.durationDays > 0 ? (
            <span className="text-xs font-medium px-2 py-1 rounded bg-black/20 text-emerald-400/80 border border-emerald-500/10">
              {treatment.durationDays} Days
            </span>
          ) : null}
          {headerAction}
        </div>
      </div>

      <h3 className="text-lg font-bold text-emerald-50 mb-2 group-hover:text-white transition-colors">
        {treatment.title}
      </h3>

      {treatment.code && (
        <div className="mb-2">
          <span className="text-[10px] tracking-wider uppercase font-semibold text-emerald-500/60 bg-emerald-950/30 px-1.5 py-0.5 rounded">
            {treatment.code}
          </span>
        </div>
      )}

      <p className="text-emerald-200/60 text-sm mb-4 line-clamp-3">
        {treatment.description || "No description available."}
      </p>

      <div className="mt-auto pt-4 border-t border-emerald-500/10 flex justify-between items-center text-sm">
        <span className="text-emerald-400/60">Price</span>
        <span className="font-semibold text-emerald-100">
          ₹ {treatment.price.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
