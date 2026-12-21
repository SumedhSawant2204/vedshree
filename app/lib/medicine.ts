const TRAILING_PACK_SUFFIX_REGEX =
  /\s*\(\s*\d+(?:\.\d+)?\s*(?:tabs?|tablets?|caps?|capsules?|ml|l|lit|ltr|litres?|liters?|g|gm|gms|grams?|mg|kg|kgs|units?|pills?|drops?|sachets?|packs?|pcs?|nos?)?\s*\)\s*$/i;

const PACK_SUFFIX_BEFORE_DOSAGE_REGEX =
  /\s*\(\s*\d+(?:\.\d+)?\s*(?:tabs?|tablets?|caps?|capsules?|ml|l|lit|ltr|litres?|liters?|g|gm|gms|grams?|mg|kg|kgs|units?|pills?|drops?|sachets?|packs?|pcs?|nos?)?\s*\)(?=\s*\()/i;

/**
 * Formats a medicine name for UI display by stripping trailing parenthetical
 * pack/unit suffixes (e.g. "(1000 tab)", "vati(1000 tab)", "(1 kg)", "(1 lit)",
 * "(450ml)", "(1000gm)", "(200)"). Does not modify DB values.
 * Falls back to `rawName` if stripping would leave an empty string.
 */
export function formatMedicineDisplayName(rawName: string): string {
  if (!rawName) return rawName;
  const trimmed = rawName.trim();
  if (!trimmed) return rawName;
  const formatted = trimmed.replace(TRAILING_PACK_SUFFIX_REGEX, "").trim();
  return formatted || rawName;
}

/**
 * Formats multi-line prescription summary text for display/print views without
 * altering stored records or dosage annotations (e.g. "(1-0-1 Tablet for 3 days)").
 */
export function formatPrescriptionSummaryForDisplay(summary: string): string {
  if (!summary) return summary;
  return summary
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      const cleanedBeforeDosage = trimmed.replace(PACK_SUFFIX_BEFORE_DOSAGE_REGEX, "").trim();
      if (cleanedBeforeDosage !== trimmed) {
        return cleanedBeforeDosage;
      }
      return formatMedicineDisplayName(trimmed);
    })
    .join("\n");
}
