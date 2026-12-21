import jsPDF from "jspdf";
import { formatPrescriptionSummaryForDisplay } from "@/app/lib/medicine";

export interface PatientReportData {
  id: string;
  regnNo: string;
  type: string;
  referrer: string | null;
  name: string;
  spouseName: string | null;
  occupation: string | null;
  dob: Date | string | null;
  age: number | null;
  gender: string;
  maritalStatus: string | null;
  address: string | null;
  contact: string | null;
  email: string | null;
  complaints: string | null;
  onsetProgress: string | null;
  dietPreferences: string | null;
  previousIllness: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  visits: Array<{
    id: string;
    visitDate: Date | string;
    notes: string | null;
    complaints: string | null;
    diagnosis: string | null;
  }>;
  appointments?: Array<{
    createdAt: Date | string;
    updatedAt?: Date | string;
    status?: string;
  }>;
  caseStudies: Array<{
    id: string;
    createdAt: Date | string;
    complaints: string | null;
    onsetProgress: string | null;
    knownDiseases: string | null;
    knownAllergies: string | null;
    bowels: string | null;
    hunger: string | null;
    sleep: string | null;
    urine: string | null;
    addiction: string | null;
    historyRaw: string | null;
    dietDetails: string | null;
    previousIllness: string | null;
    familyHistory: string | null;
    menstrualHistory: string | null;
    obstetricHistory: string | null;
    reports: string | null;
    diagnosis: string | null;
    treatmentPlan: string | null;
    selectedDietPlan: string | null;
    medicinesSummary: string | null;
    panchakarmaDetails: unknown;
    investigationText: string | null;
    investigationFile: string | null;
    generalExam: {
      heightCm: number | null;
      weightKg: number | null;
      pulse: string | null;
      bp: string | null;
      pallor: boolean | null;
      tongue: string | null;
      icterus: boolean | null;
      edema: boolean | null;
      temp: number | null;
      prakruti: string | null;
      dhatu: string | null;
      guna: string | null;
      notes: string | null;
    } | null;
    systemicExam: {
      rs: string | null;
      csv: string | null;
      pa: string | null;
      cns: string | null;
      ent: string | null;
      psy: string | null;
      localExam: string | null;
      currentMeds: string | null;
      diagnosis: string | null;
      investigationAdvised: string | null;
    } | null;
  }>;
  history: {
    diseases: string | null;
    bowels?: string | null;
    sleep?: string | null;
    addiction?: string | null;
    allergies: string | null;
    hunger?: string | null;
    urine?: string | null;
    notes: string | null;
  } | null;
}

export function formatReportDate(date: Date | string | null | undefined): string {
  if (!date) return "Not specified";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Not specified";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function calculatePatientAge(dob: Date | string | null | undefined): number | null {
  if (!dob) return null;
  const birthDate = new Date(dob);
  if (Number.isNaN(birthDate.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

/**
 * Returns the most recent activity date across visits, case studies, and appointments.
 */
export function getLastVisitedDate(
  patient: Pick<PatientReportData, "visits" | "caseStudies" | "appointments">
): Date | null {
  const candidates: Array<Date | string | null | undefined> = [
    patient.visits?.[0]?.visitDate,
    patient.caseStudies?.[0]?.createdAt,
    patient.appointments?.[0]?.createdAt,
  ];

  let latest: Date | null = null;
  for (const raw of candidates) {
    if (!raw) continue;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) continue;
    if (!latest || d.getTime() > latest.getTime()) {
      latest = d;
    }
  }
  return latest;
}

export function generatePatientReportPdf(patient: PatientReportData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  const addText = (text: string, x: number, y: number, maxWidth: number = pageWidth - 20) => {
    if (!text) return y;
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, x, y);
    return y + lines.length * 7;
  };

  const checkNewPage = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - 20) {
      doc.addPage();
      yPosition = 20;
      return true;
    }
    return false;
  };

  const addSectionHeader = (title: string) => {
    checkNewPage(20);
    yPosition += 10;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(title, 20, yPosition);
    yPosition += 10;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
  };

  const addField = (
    label: string,
    value: string | number | boolean | null | undefined,
    indent: number = 0
  ) => {
    if (value !== null && value !== undefined && value !== "") {
      checkNewPage(10);
      const xPos = 20 + indent;
      yPosition = addText(`${label}: ${value}`, xPos, yPosition);
      yPosition += 3;
    }
  };

  const createSectionTable = (
    title: string,
    data: Array<{ label: string; value: string | number | boolean | null | undefined }>
  ) => {
    checkNewPage(30);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setFillColor(46, 125, 50);
    doc.rect(15, yPosition - 5, pageWidth - 30, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.text(title, pageWidth / 2, yPosition, { align: "center" });
    doc.setTextColor(0, 0, 0);
    yPosition += 15;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setFillColor(240, 248, 255);
    doc.rect(15, yPosition - 3, pageWidth - 30, 6, "F");
    doc.text("Field", 20, yPosition);
    doc.text("Value", (pageWidth - 30) / 2 + 20, yPosition);
    yPosition += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    data.forEach((item, index) => {
      if (item.value !== null && item.value !== undefined && item.value !== "") {
        const col1Width = (pageWidth - 30) / 2 - 5;
        const col2Width = (pageWidth - 30) / 2 - 10;

        const labelLines = doc.splitTextToSize(item.label, col1Width);
        const valueLines = doc.splitTextToSize(String(item.value), col2Width);

        const lineCount = Math.max(labelLines.length, valueLines.length);
        const lineHeight = 5;
        const rowHeight = Math.max(lineCount * lineHeight + 4, 8);

        checkNewPage(rowHeight);

        if (index % 2 === 0) {
          doc.setFillColor(250, 250, 250);
          doc.rect(15, yPosition - 3, pageWidth - 30, rowHeight, "F");
        }

        doc.setDrawColor(220, 220, 220);
        doc.line(15, yPosition - 3, pageWidth - 15, yPosition - 3);
        doc.line(15, yPosition - 3 + rowHeight, pageWidth - 15, yPosition - 3 + rowHeight);
        doc.line(15, yPosition - 3, 15, yPosition - 3 + rowHeight);
        doc.line(pageWidth - 15, yPosition - 3, pageWidth - 15, yPosition - 3 + rowHeight);
        doc.line(
          (pageWidth - 30) / 2 + 15,
          yPosition - 3,
          (pageWidth - 30) / 2 + 15,
          yPosition - 3 + rowHeight
        );

        doc.text(labelLines, 20, yPosition + 2);
        doc.text(valueLines, (pageWidth - 30) / 2 + 20, yPosition + 2);

        yPosition += rowHeight;
      }
    });

    yPosition += 10;
  };

  const createPanchakarmaTable = (title: string, details: unknown) => {
    let data = details;
    if (typeof details === "string") {
      try {
        data = JSON.parse(details);
      } catch {
        return;
      }
    }

    if (!Array.isArray(data) || data.length === 0) return;

    const activeItems = data.filter((item: any) => item.pk1 || item.pk2 || item.pk3);
    if (activeItems.length === 0) return;

    checkNewPage(30);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setFillColor(46, 125, 50);
    doc.rect(15, yPosition - 5, pageWidth - 30, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.text(title, pageWidth / 2, yPosition, { align: "center" });
    doc.setTextColor(0, 0, 0);
    yPosition += 15;

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setFillColor(240, 248, 255);
    const headerHeight = 8;
    doc.rect(15, yPosition - 5, pageWidth - 30, headerHeight, "F");

    const col1X = 20;
    const col2X = pageWidth * 0.55;
    const col3X = pageWidth * 0.7;
    const col4X = pageWidth * 0.85;

    doc.text("Procedure", col1X, yPosition);
    doc.text("PK I", col2X, yPosition, { align: "center" });
    doc.text("PK II", col3X, yPosition, { align: "center" });
    doc.text("PK III", col4X, yPosition, { align: "center" });

    yPosition += headerHeight;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    activeItems.forEach((item: any, index: number) => {
      const procedureName = item.name || "Unknown";
      const nameLines = doc.splitTextToSize(procedureName, pageWidth * 0.5 - 25);

      const lineCount = nameLines.length;
      const lineHeight = 5;
      const rowHeight = Math.max(lineCount * lineHeight + 4, 8);

      checkNewPage(rowHeight);

      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(15, yPosition - 5, pageWidth - 30, rowHeight, "F");
      }

      doc.setDrawColor(220, 220, 220);
      const lineY = yPosition - 5;
      const lineYBottom = yPosition + rowHeight - 5;

      doc.line(15, lineY, pageWidth - 15, lineY);
      doc.line(15, lineYBottom, pageWidth - 15, lineYBottom);
      doc.line(15, lineY, 15, lineYBottom);
      doc.line(pageWidth - 15, lineY, pageWidth - 15, lineYBottom);

      doc.line(pageWidth * 0.5, lineY, pageWidth * 0.5, lineYBottom);
      doc.line(pageWidth * 0.65, lineY, pageWidth * 0.65, lineYBottom);
      doc.line(pageWidth * 0.8, lineY, pageWidth * 0.8, lineYBottom);

      doc.text(nameLines, col1X, yPosition);

      if (item.pk1) doc.text("Yes", col2X, yPosition, { align: "center" });
      if (item.pk2) doc.text("Yes", col3X, yPosition, { align: "center" });
      if (item.pk3) doc.text("Yes", col4X, yPosition, { align: "center" });

      yPosition += rowHeight;
    });

    yPosition += 5;
  };

  // Header
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("VEDSHREE MEDICAL CENTER", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 15;

  doc.setFontSize(16);
  doc.text("COMPLETE PATIENT REPORT", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 20;

  // Patient Basic Information
  const patientData = [
    { label: "Patient Name", value: patient.name },
    { label: "Registration Number", value: patient.regnNo },
    { label: "Patient Type", value: patient.type },
    { label: "Gender", value: patient.gender },
    { label: "Age", value: patient.age || calculatePatientAge(patient.dob) || "Not specified" },
    { label: "Date of Birth", value: formatReportDate(patient.dob) },
    { label: "Marital Status", value: patient.maritalStatus },
    { label: "Occupation", value: patient.occupation },
    { label: "Spouse Name", value: patient.spouseName },
    { label: "Contact Number", value: patient.contact },
    { label: "Email Address", value: patient.email },
    { label: "Address", value: patient.address },
    { label: "Referrer", value: patient.referrer },
    { label: "Registration Date", value: formatReportDate(patient.createdAt) },
  ];
  createSectionTable("PATIENT INFORMATION", patientData);

  // Medical History
  if (patient.history) {
    const medicalHistoryData = [
      { label: "Chronic/Past Diseases", value: patient.history.diseases },
      { label: "Bowel Habits", value: patient.history.bowels },
      { label: "Sleep Quality/Issues", value: patient.history.sleep },
      { label: "Addiction (Smoking, Alcohol, etc.)", value: patient.history.addiction },
      { label: "Known Allergies", value: patient.history.allergies },
      { label: "Appetite Pattern", value: patient.history.hunger },
      { label: "Urinary Habits/Issues", value: patient.history.urine },
      { label: "Additional Notes", value: patient.history.notes },
    ];
    createSectionTable("MEDICAL HISTORY", medicalHistoryData);
  }

  // Clinical Summary Section
  const clinicalSummaryData = [
    { label: "Chief Complaints", value: patient.complaints },
    { label: "Onset & Progress", value: patient.onsetProgress },
    { label: "Diet Preferences", value: patient.dietPreferences },
    { label: "Previous Illness", value: patient.previousIllness },
  ];
  createSectionTable("PATIENT CLINICAL SUMMARY", clinicalSummaryData);

  // Visit History
  if (patient.visits.length > 0) {
    addSectionHeader("VISIT HISTORY");

    patient.visits.forEach((visit, index) => {
      checkNewPage(20);
      doc.setFont("helvetica", "bold");
      yPosition = addText(`Visit ${index + 1} - ${formatReportDate(visit.visitDate)}`, 20, yPosition);
      yPosition += 5;
      doc.setFont("helvetica", "normal");

      addField("Complaints", visit.complaints, 5);
      addField("Diagnosis", visit.diagnosis, 5);
      addField("Notes", visit.notes, 5);
      yPosition += 5;
    });
  }

  // Case Studies
  if (patient.caseStudies.length > 0) {
    doc.addPage();
    yPosition = 20;

    addSectionHeader("CASE STUDIES");

    patient.caseStudies.forEach((caseStudy, index) => {
      if (index > 0) checkNewPage(30);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      yPosition = addText(
        `Case Study ${index + 1} - ${formatReportDate(caseStudy.createdAt)}`,
        20,
        yPosition
      );
      yPosition += 8;
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      // 1. Onset & Progress
      const onsetData = [
        { label: "Chief Complaints", value: caseStudy.complaints },
        { label: "Onset & Progress", value: caseStudy.onsetProgress },
      ];
      createSectionTable("ONSET & PROGRESS", onsetData);

      // 2. History and Lifestyle
      const historyLifestyleData = [
        { label: "Known Diseases", value: caseStudy.knownDiseases },
        { label: "Known Allergies", value: caseStudy.knownAllergies },
        { label: "Bowels", value: caseStudy.bowels },
        { label: "Hunger", value: caseStudy.hunger },
        { label: "Sleep", value: caseStudy.sleep },
        { label: "Urine", value: caseStudy.urine },
        { label: "Addiction", value: caseStudy.addiction },
        { label: "Diet", value: caseStudy.dietDetails },
        { label: "Previous Illness / Accident / Surgeries", value: caseStudy.previousIllness },
        { label: "Family History", value: caseStudy.familyHistory },
        { label: "Menstrual History", value: caseStudy.menstrualHistory },
        { label: "Obstetric History", value: caseStudy.obstetricHistory },
        { label: "Additional History Notes", value: caseStudy.historyRaw },
      ];
      createSectionTable("HISTORY AND LIFESTYLE", historyLifestyleData);

      // 3. General Examination
      if (caseStudy.generalExam) {
        const genExam = caseStudy.generalExam;
        const generalExamData = [
          { label: "Height", value: genExam.heightCm ? `${genExam.heightCm} cm` : null },
          { label: "Weight", value: genExam.weightKg ? `${genExam.weightKg} kg` : null },
          {
            label: "BMI",
            value:
              genExam.heightCm && genExam.weightKg
                ? (genExam.weightKg / Math.pow(genExam.heightCm / 100, 2)).toFixed(1)
                : null,
          },
          { label: "Pulse Rate", value: genExam.pulse },
          { label: "Blood Pressure", value: genExam.bp },
          { label: "Temperature", value: genExam.temp ? `${genExam.temp}°C` : null },
          {
            label: "Pallor",
            value: genExam.pallor ? "Present" : genExam.pallor === false ? "Absent" : null,
          },
          {
            label: "Icterus",
            value: genExam.icterus ? "Present" : genExam.icterus === false ? "Absent" : null,
          },
          {
            label: "Edema",
            value: genExam.edema ? "Present" : genExam.edema === false ? "Absent" : null,
          },
          { label: "Tongue Examination", value: genExam.tongue },
          { label: "Prakruti (Constitution)", value: genExam.prakruti },
          { label: "Dhatu Assessment", value: genExam.dhatu },
          { label: "Guna Assessment", value: genExam.guna },
          { label: "Additional Notes", value: genExam.notes },
        ];
        createSectionTable("GENERAL EXAMINATION", generalExamData);
      }

      // 4. Systemic Examination
      if (caseStudy.systemicExam) {
        const sysExam = caseStudy.systemicExam;
        const systemicExamData = [
          { label: "Respiratory System (RS)", value: sysExam.rs },
          { label: "Cardiovascular System (CVS)", value: sysExam.csv },
          { label: "Per Abdominal Examination (PA)", value: sysExam.pa },
          { label: "Central Nervous System (CNS)", value: sysExam.cns },
          { label: "ENT Examination", value: sysExam.ent },
          { label: "Psychiatric Assessment (PSY)", value: sysExam.psy },
          { label: "Local Examination", value: sysExam.localExam },
          { label: "Current Medications", value: sysExam.currentMeds },
          { label: "Systemic Diagnosis", value: sysExam.diagnosis },
          { label: "Investigation Advised", value: sysExam.investigationAdvised },
        ];
        createSectionTable("SYSTEMIC EXAMINATION", systemicExamData);
      }

      // 5. Investigation
      if (caseStudy.investigationText || caseStudy.investigationFile) {
        const investigationData = [
          { label: "Investigation Details", value: caseStudy.investigationText },
          { label: "Investigation Report File", value: caseStudy.investigationFile },
        ];
        createSectionTable("INVESTIGATION", investigationData);
      }

      // 6. Clinical Summary
      const clinicalDetailsData = [
        { label: "Laboratory Reports", value: caseStudy.reports },
        { label: "Clinical Diagnosis", value: caseStudy.diagnosis },
        { label: "Treatment Plan", value: caseStudy.treatmentPlan },
        {
          label: "Medicines Prescribed",
          value: caseStudy.medicinesSummary
            ? formatPrescriptionSummaryForDisplay(caseStudy.medicinesSummary)
            : null,
        },
        { label: "Diet Plan", value: caseStudy.selectedDietPlan },
      ];
      createSectionTable("CLINICAL SUMMARY", clinicalDetailsData);

      // 7. Treatment Per Day Plan (Panchakarma)
      if (caseStudy.panchakarmaDetails) {
        createPanchakarmaTable("TREATMENT PER DAY PLAN", caseStudy.panchakarmaDetails);
      }

      yPosition += 10;
    });
  }

  // Comprehensive Summary
  addSectionHeader("COMPREHENSIVE SUMMARY");

  checkNewPage(20);
  doc.setFont("helvetica", "bold");
  yPosition = addText("Patient Overview:", 20, yPosition);
  yPosition += 5;
  doc.setFont("helvetica", "normal");

  const summaryText = `${patient.name} (${patient.regnNo}) is a ${patient.age || calculatePatientAge(patient.dob) || "age unknown"} year old ${patient.gender.toLowerCase()} patient who presented with ${patient.complaints || "various complaints"}.`;
  yPosition = addText(summaryText, 20, yPosition);
  yPosition += 10;

  if (patient.caseStudies.length > 0) {
    const latestCaseStudy = patient.caseStudies[0];
    checkNewPage(15);
    doc.setFont("helvetica", "bold");
    yPosition = addText("Latest Treatment Summary:", 20, yPosition);
    yPosition += 5;
    doc.setFont("helvetica", "normal");

    if (latestCaseStudy.diagnosis) {
      yPosition = addText(`Diagnosis: ${latestCaseStudy.diagnosis}`, 20, yPosition);
      yPosition += 5;
    }

    if (latestCaseStudy.treatmentPlan) {
      yPosition = addText(`Treatment Plan: ${latestCaseStudy.treatmentPlan}`, 20, yPosition);
      yPosition += 5;
    }

    if (latestCaseStudy.medicinesSummary) {
      yPosition = addText(
        `Medications: ${formatPrescriptionSummaryForDisplay(latestCaseStudy.medicinesSummary)}`,
        20,
        yPosition
      );
      yPosition += 5;
    }
  }

  // Footer
  yPosition = pageHeight - 30;
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`Report Generated on: ${new Date().toLocaleDateString()}`, 20, yPosition);
  doc.text(
    "Vedshree Medical Center - Complete Patient Report System",
    pageWidth / 2,
    yPosition,
    { align: "center" }
  );

  const fileName = `Complete_Patient_Report_${patient.name.replace(/\s+/g, "_")}_${patient.regnNo}.pdf`;
  doc.save(fileName);
}
