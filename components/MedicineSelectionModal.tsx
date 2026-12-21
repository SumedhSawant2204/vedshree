"use client";

import { useState, useEffect, useMemo } from "react";
import { X, Search, Pill, Settings } from "lucide-react";
import DosageConfigurationModal, { DosageData } from "./DosageConfigurationModal";
import { formatMedicineDisplayName } from "@/app/lib/medicine";

interface Medicine {
  id: string;
  name: string;
  codeName: string | null;
  dosageForm: string | null;
  dosageUnit: string | null;
  dosageStrength: string | null;
  rate: number;
  type: string | null;
  quantity: number;
}

export interface SelectedMedicine extends Medicine {
  dosage?: DosageData;
}

interface MedicineSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (medicines: SelectedMedicine[]) => void;
  selectedMedicines?: SelectedMedicine[];
}

export default function MedicineSelectionModal({
  isOpen,
  onClose,
  onSelect,
  selectedMedicines = [],
}: MedicineSelectionModalProps) {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");

  // Store selected medicines with their dosage data in a Map for easy access
  const [selectedMap, setSelectedMap] = useState<Map<string, SelectedMedicine>>(new Map());

  const [configuringMedicine, setConfiguringMedicine] = useState<Medicine | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchMedicines();
      // Initialize map from props
      const map = new Map<string, SelectedMedicine>();
      selectedMedicines.forEach(m => map.set(m.id, m));
      setSelectedMap(map);
    }
  }, [isOpen, selectedMedicines]);

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/medicines");
      if (response.ok) {
        const data = await response.json();
        setMedicines(data.medicines || []);
      }
    } catch (error) {
      console.error("Error fetching medicines:", error);
    } finally {
      setLoading(false);
    }
  };

  // Get unique medicine types
  const medicineTypes = useMemo(() => {
    const types = new Set<string>();
    medicines.forEach((med) => {
      if (med.type) {
        types.add(med.type);
      }
    });
    return Array.from(types).sort();
  }, [medicines]);

  // Track duplicate formatted base names for secondary disambiguation
  const baseNameCounts = useMemo(() => {
    const counts = new Map<string, number>();
    medicines.forEach((med) => {
      const key = formatMedicineDisplayName(med.name).toLowerCase();
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return counts;
  }, [medicines]);

  // Filter medicines based on search and type
  const filteredMedicines = useMemo(() => {
    const query = searchTerm.toLowerCase();
    return medicines.filter((med) => {
      const displayName = formatMedicineDisplayName(med.name).toLowerCase();
      const matchesSearch =
        med.name.toLowerCase().includes(query) ||
        displayName.includes(query) ||
        (med.codeName && med.codeName.toLowerCase().includes(query));
      const matchesType = selectedType === "All" || med.type === selectedType;
      return matchesSearch && matchesType;
    });
  }, [medicines, searchTerm, selectedType]);

  const handleMedicineClick = (medicine: Medicine) => {
    // If already selected, maybe just open config?
    // Or toggle selection?
    // User requirement: "on clicking any specific medicine it open a pop-up card"
    // So we open config modal first.
    setConfiguringMedicine(medicine);
  };

  const handleDosageSave = (dosage: DosageData) => {
    if (!configuringMedicine) return;

    // Add to selected map with dosage
    const newMap = new Map(selectedMap);
    newMap.set(configuringMedicine.id, {
      ...configuringMedicine,
      dosage,
    });
    setSelectedMap(newMap);
    setConfiguringMedicine(null);
  };

  const removeMedicine = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // prevent opening modal
    const newMap = new Map(selectedMap);
    newMap.delete(id);
    setSelectedMap(newMap);
  };

  const handleConfirm = () => {
    onSelect(Array.from(selectedMap.values()));
    onClose();
  };

  const handleCancel = () => {
    // Reset local state to props
    const map = new Map<string, SelectedMedicine>();
    selectedMedicines.forEach(m => map.set(m.id, m));
    setSelectedMap(map);

    setSearchTerm("");
    setSelectedType("All");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-emerald-900/40 border border-emerald-400/20 rounded-xl p-6 max-w-4xl w-full max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Pill className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-semibold text-white">
                Select Medicines
              </h2>
            </div>
            <button
              onClick={handleCancel}
              className="text-emerald-200/80 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Search and Filter */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-400/60" />
              <input
                type="text"
                placeholder="Search medicines..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 h-11 rounded-md bg-black/30 border border-emerald-400/20 text-white placeholder-emerald-200/50 outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full h-11 rounded-md bg-black/30 border border-emerald-400/20 text-white px-4 outline-none focus:border-emerald-400"
              >
                <option value="All">All Types</option>
                {medicineTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Medicine List */}
          <div className="flex-1 overflow-y-auto mb-6 space-y-2">
            {loading ? (
              <div className="text-center py-8 text-emerald-200/80">
                Loading medicines...
              </div>
            ) : filteredMedicines.length === 0 ? (
              <div className="text-center py-8 text-emerald-200/80">
                No medicines found.
              </div>
            ) : (
              filteredMedicines.map((medicine) => {
                const isSelected = selectedMap.has(medicine.id);
                const selectedData = selectedMap.get(medicine.id);
                const displayName = formatMedicineDisplayName(medicine.name);
                const isDuplicateBaseName = (baseNameCounts.get(displayName.toLowerCase()) || 0) > 1;

                return (
                  <div
                    key={medicine.id}
                    onClick={() => handleMedicineClick(medicine)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${isSelected
                      ? "bg-emerald-500/20 border-emerald-400/50"
                      : "bg-black/20 border-emerald-400/20 hover:border-emerald-400/40"
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-white font-medium" title={medicine.name}>
                            {displayName}
                          </h3>
                          {isDuplicateBaseName && medicine.name !== displayName && (
                            <span className="text-[10px] bg-black/30 text-emerald-200/70 px-1.5 py-0.5 rounded border border-emerald-400/20" title={medicine.name}>
                              {medicine.name}
                            </span>
                          )}
                          {isSelected && (
                            <div className="flex gap-2">
                              <span className="text-xs bg-emerald-500 text-white px-2 py-1 rounded">
                                Selected
                              </span>
                              {selectedData?.dosage && (
                                <span className="text-xs bg-emerald-700/50 text-emerald-200 px-2 py-1 rounded border border-emerald-500/30">
                                  {selectedData.dosage.morning}-{selectedData.dosage.afternoon}-{selectedData.dosage.evening} ({selectedData.dosage.unit}) x {selectedData.dosage.days}D
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        {medicine.codeName && (
                          <p className="text-sm text-emerald-200/70 mt-1">
                            Code: {medicine.codeName}
                          </p>
                        )}
                      </div>

                      {isSelected ? (
                        <button
                          onClick={(e) => removeMedicine(e, medicine.id)}
                          className="p-2 bg-red-500/10 text-red-400 rounded-full hover:bg-red-500/20"
                          title="Remove"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="p-2">
                          <Settings className="w-5 h-5 text-emerald-400/50" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-emerald-400/20">
            <div className="text-sm text-emerald-200/80">
              {selectedMap.size} medicine(s) selected
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleCancel}
                className="px-6 h-11 rounded-md bg-gray-700/50 text-white hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-6 h-11 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-medium hover:brightness-110 transition-all"
              >
                Add Selected ({selectedMap.size})
              </button>
            </div>
          </div>
        </div>
      </div>

      <DosageConfigurationModal
        isOpen={!!configuringMedicine}
        onClose={() => setConfiguringMedicine(null)}
        onSave={handleDosageSave}
        medicineName={configuringMedicine ? formatMedicineDisplayName(configuringMedicine.name) : ""}
        medicineTitle={configuringMedicine?.name || ""}
        initialData={configuringMedicine && selectedMap.has(configuringMedicine.id) ? selectedMap.get(configuringMedicine.id)?.dosage : undefined}
      />
    </>
  );
}

