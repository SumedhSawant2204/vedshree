"use client";

import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { formatMedicineDisplayName } from "@/app/lib/medicine";

export type DosageData = {
    morning: number;
    afternoon: number;
    evening: number;
    unit: string;
    days: number;
};

interface DosageConfigurationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: DosageData) => void;
    medicineName: string;
    medicineTitle?: string;
    initialData?: DosageData;
}

const UNITS = ["Tablet", "ml", "gm", "Drop", "Capsule", "Sachet", "Pills"];

export default function DosageConfigurationModal({
    isOpen,
    onClose,
    onSave,
    medicineName,
    medicineTitle,
    initialData,
}: DosageConfigurationModalProps) {
    const [data, setData] = useState<DosageData>({
        morning: 0,
        afternoon: 0,
        evening: 0,
        unit: "Tablet",
        days: 3,
    });

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setData(initialData);
            } else {
                // Reset to defaults if no initial data
                setData({
                    morning: 0,
                    afternoon: 0,
                    evening: 0,
                    unit: "Tablet",
                    days: 3,
                });
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSave = () => {
        onSave(data);
        onClose();
    };

    const update = (key: keyof DosageData, val: any) => {
        setData(prev => ({ ...prev, [key]: val }));
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div className="bg-emerald-950 border border-emerald-400/30 rounded-xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-emerald-100 truncate pr-2" title={medicineTitle || medicineName}>
                        Dosage: {formatMedicineDisplayName(medicineName)}
                    </h3>
                    <button onClick={onClose} className="text-emerald-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="space-y-4">
                    {/* Dosage Inputs */}
                    <div>
                        <label className="text-xs text-emerald-300 uppercase font-semibold mb-2 block">Dosage Pattern</label>
                        <div className="flex items-center gap-2 justify-between bg-black/20 p-2 rounded-lg border border-emerald-500/20">
                            <div className="text-center">
                                <label className="text-xs text-emerald-400 block mb-1">Morn</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.morning}
                                    onChange={(e) => update("morning", Number(e.target.value))}
                                    className="w-14 h-10 bg-emerald-900/40 border border-emerald-500/30 rounded text-center text-white outline-none focus:border-emerald-400"
                                />
                            </div>
                            <span className="text-emerald-500 font-bold">-</span>
                            <div className="text-center">
                                <label className="text-xs text-emerald-400 block mb-1">Aft</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.afternoon}
                                    onChange={(e) => update("afternoon", Number(e.target.value))}
                                    className="w-14 h-10 bg-emerald-900/40 border border-emerald-500/30 rounded text-center text-white outline-none focus:border-emerald-400"
                                />
                            </div>
                            <span className="text-emerald-500 font-bold">-</span>
                            <div className="text-center">
                                <label className="text-xs text-emerald-400 block mb-1">Eve</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.evening}
                                    onChange={(e) => update("evening", Number(e.target.value))}
                                    className="w-14 h-10 bg-emerald-900/40 border border-emerald-500/30 rounded text-center text-white outline-none focus:border-emerald-400"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs text-emerald-300 uppercase font-semibold mb-1 block">Unit</label>
                            <select
                                value={data.unit}
                                onChange={(e) => update("unit", e.target.value)}
                                className="w-full h-10 bg-emerald-900/40 border border-emerald-500/30 rounded px-2 text-white outline-none focus:border-emerald-400 text-sm"
                            >
                                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-emerald-300 uppercase font-semibold mb-1 block">Days</label>
                            <div className="flex items-center">
                                <input
                                    type="number"
                                    min="1"
                                    value={data.days}
                                    onChange={(e) => update("days", Number(e.target.value))}
                                    className="w-full h-10 bg-emerald-900/40 border border-emerald-500/30 rounded px-2 text-white outline-none focus:border-emerald-400 text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSave}
                        className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors mt-2"
                    >
                        <Check className="w-4 h-4" />
                        Save Dosage
                    </button>
                </div>
            </div>
        </div>
    );
}
