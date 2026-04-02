"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import MenuBar from "@/components/MenuBar";
import jsPDF from 'jspdf';
import {
  Search,
  Filter,
  FileText,
  Calendar,
  User,
  Phone,
  Mail,
  MapPin,
  Eye,
  Plus
} from 'lucide-react';

interface Patient {
  id: string;
  regnNo: string;
  type: string;
  referrer: string | null;
  name: string;
  spouseName: string | null;
  occupation: string | null;
  dob: Date | null;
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
  createdAt: Date;
  updatedAt: Date;
  visits: Array<{
    id: string;
    visitDate: Date;
    notes: string | null;
    complaints: string | null;
    diagnosis: string | null;
  }>;
  caseStudies: Array<{
    id: string;
    createdAt: Date;
    complaints: string | null;
    onsetProgress: string | null;
    historyRaw: string | null;
    dietDetails: string | null;
    previousIllness: string | null;
    reports: string | null;
    diagnosis: string | null;
    treatmentPlan: string | null;
    medicinesSummary: string | null;
    panchakarmaDetails: string | null;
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
    } | null;
  }>;
  history: {
    diseases: string | null;
    bowels: string | null;
    sleep: string | null;
    addiction: string | null;
    allergies: string | null;
    hunger: string | null;
    urine: string | null;
    notes: string | null;
  } | null;
}

export default function ReportsPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await fetch('/api/patients');
      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients || []);
      }
    } catch (err) {
      console.error('Error fetching patients:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(patient => {
    const searchLower = searchTerm.toLowerCase();
    const name = patient.name || '';
    const regnNo = patient.regnNo || '';
    const contact = patient.contact || '';
    const complaints = patient.complaints || '';

    return name.toLowerCase().includes(searchLower) ||
      regnNo.toLowerCase().includes(searchLower) ||
      contact.toLowerCase().includes(searchLower) ||
      complaints.toLowerCase().includes(searchLower);
  });

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Not specified';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateAge = (dob: Date | null) => {
    if (!dob) return null;
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const generateReport = (patient: Patient) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 20;

    // Helper function to add text with word wrap
    const addText = (text: string, x: number, y: number, maxWidth: number = pageWidth - 20) => {
      if (!text) return y;
      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, x, y);
      return y + (lines.length * 7);
    };

    // Helper function to add a new page if needed
    const checkNewPage = (requiredSpace: number) => {
      if (yPosition + requiredSpace > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
        return true;
      }
      return false;
    };

    // Helper function to add section header
    const addSectionHeader = (title: string) => {
      checkNewPage(20);
      yPosition += 10;
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(title, 20, yPosition);
      yPosition += 10;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
    };

    // Helper function to add field
    const addField = (label: string, value: string | number | boolean | null | undefined, indent: number = 0) => {
      if (value !== null && value !== undefined && value !== '') {
        checkNewPage(10);
        const xPos = 20 + indent;
        yPosition = addText(`${label}: ${value}`, xPos, yPosition);
        yPosition += 3;
      }
    };

    // Helper function to create a section table
    const createSectionTable = (title: string, data: Array<{ label: string, value: string | number | boolean | null | undefined }>) => {
      checkNewPage(30);

      // Section header
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setFillColor(46, 125, 50); // Emerald color
      doc.rect(15, yPosition - 5, pageWidth - 30, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.text(title, pageWidth / 2, yPosition, { align: 'center' });
      doc.setTextColor(0, 0, 0);
      yPosition += 15;

      // Table header
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setFillColor(240, 248, 255);
      doc.rect(15, yPosition - 3, pageWidth - 30, 6, 'F');
      doc.text('Field', 20, yPosition);
      doc.text('Value', (pageWidth - 30) / 2 + 20, yPosition);
      yPosition += 8;

      // Table rows
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);

      data.forEach((item, index) => {
        if (item.value !== null && item.value !== undefined && item.value !== '') {
          // Calculate needed height first
          const col1Width = (pageWidth - 30) / 2 - 5;
          const col2Width = (pageWidth - 30) / 2 - 10;

          const labelLines = doc.splitTextToSize(item.label, col1Width);
          const valueLines = doc.splitTextToSize(String(item.value), col2Width);

          const lineCount = Math.max(labelLines.length, valueLines.length);
          const lineHeight = 5; // mm per line
          const rowHeight = Math.max(lineCount * lineHeight + 4, 8); // +4 for padding, min 8

          checkNewPage(rowHeight);

          // Alternate row colors
          if (index % 2 === 0) {
            doc.setFillColor(250, 250, 250);
            doc.rect(15, yPosition - 3, pageWidth - 30, rowHeight, 'F');
          }

          // Draw borders
          doc.setDrawColor(220, 220, 220);
          doc.line(15, yPosition - 3, pageWidth - 15, yPosition - 3); // Top
          doc.line(15, yPosition - 3 + rowHeight, pageWidth - 15, yPosition - 3 + rowHeight); // Bottom
          doc.line(15, yPosition - 3, 15, yPosition - 3 + rowHeight); // Left
          doc.line(pageWidth - 15, yPosition - 3, pageWidth - 15, yPosition - 3 + rowHeight); // Right
          doc.line((pageWidth - 30) / 2 + 15, yPosition - 3, (pageWidth - 30) / 2 + 15, yPosition - 3 + rowHeight); // Middle

          // Add content (vertically centered + padding)
          // Simple top padding approach
          doc.text(labelLines, 20, yPosition + 2);
          doc.text(valueLines, (pageWidth - 30) / 2 + 20, yPosition + 2);

          yPosition += rowHeight;
        }
      });

      yPosition += 10;
    };

    // Helper function to create Panchakarma specific table
    const createPanchakarmaTable = (title: string, details: any) => {
      // Parse if string
      let data = details;
      if (typeof details === 'string') {
        try {
          data = JSON.parse(details);
        } catch (e) {
          // If parse fails, treat as simple string and use standard generic table or just text
          return;
        }
      }

      if (!Array.isArray(data) || data.length === 0) return;

      // Filter only selected items (where at least one PK is true)
      const activeItems = data.filter((item: any) => item.pk1 || item.pk2 || item.pk3);
      if (activeItems.length === 0) return;

      checkNewPage(30);

      // Section header
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setFillColor(46, 125, 50); // Emerald color
      doc.rect(15, yPosition - 5, pageWidth - 30, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.text(title, pageWidth / 2, yPosition, { align: 'center' });
      doc.setTextColor(0, 0, 0);
      yPosition += 15;

      // Table header
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setFillColor(240, 248, 255);
      const headerHeight = 8;
      doc.rect(15, yPosition - 5, pageWidth - 30, headerHeight, 'F');

      // Columns: Procedure (40%), PK I (20%), PK II (20%), PK III (20%)
      const col1X = 20;
      const col2X = pageWidth * 0.55;
      const col3X = pageWidth * 0.70;
      const col4X = pageWidth * 0.85;

      doc.text('Procedure', col1X, yPosition);
      doc.text('PK I', col2X, yPosition, { align: 'center' });
      doc.text('PK II', col3X, yPosition, { align: 'center' });
      doc.text('PK III', col4X, yPosition, { align: 'center' });

      yPosition += headerHeight;

      // Table rows
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);

      activeItems.forEach((item: any, index: number) => {
        const procedureName = item.name || 'Unknown';
        const nameLines = doc.splitTextToSize(procedureName, (pageWidth * 0.5) - 25);

        const lineCount = nameLines.length;
        const lineHeight = 5;
        const rowHeight = Math.max(lineCount * lineHeight + 4, 8);

        checkNewPage(rowHeight);

        // Alternate row colors
        if (index % 2 === 0) {
          doc.setFillColor(250, 250, 250);
          doc.rect(15, yPosition - 5, pageWidth - 30, rowHeight, 'F');
        }

        // Draw borders
        doc.setDrawColor(220, 220, 220);
        const lineY = yPosition - 5;
        const lineYBottom = yPosition + rowHeight - 5;

        doc.line(15, lineY, pageWidth - 15, lineY); // Top
        doc.line(15, lineYBottom, pageWidth - 15, lineYBottom); // Bottom
        doc.line(15, lineY, 15, lineYBottom); // Left
        doc.line(pageWidth - 15, lineY, pageWidth - 15, lineYBottom); // Right

        // Vertical dividers
        doc.line(pageWidth * 0.5, lineY, pageWidth * 0.5, lineYBottom);
        doc.line(pageWidth * 0.65, lineY, pageWidth * 0.65, lineYBottom);
        doc.line(pageWidth * 0.8, lineY, pageWidth * 0.8, lineYBottom);

        doc.text(nameLines, col1X, yPosition);

        // Checkmarks
        if (item.pk1) doc.text('Yes', col2X, yPosition, { align: 'center' });
        if (item.pk2) doc.text('Yes', col3X, yPosition, { align: 'center' });
        if (item.pk3) doc.text('Yes', col4X, yPosition, { align: 'center' });

        yPosition += rowHeight;
      });

      yPosition += 5;
    };

    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('VEDSHREE MEDICAL CENTER', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    doc.setFontSize(16);
    doc.text('COMPLETE PATIENT REPORT', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 20;

    // Patient Basic Information - Tabular Format
    const patientData = [
      { label: 'Patient Name', value: patient.name },
      { label: 'Registration Number', value: patient.regnNo },
      { label: 'Patient Type', value: patient.type },
      { label: 'Gender', value: patient.gender },
      { label: 'Age', value: patient.age || calculateAge(patient.dob) || 'Not specified' },
      { label: 'Date of Birth', value: formatDate(patient.dob) },
      { label: 'Marital Status', value: patient.maritalStatus },
      { label: 'Occupation', value: patient.occupation },
      { label: 'Spouse Name', value: patient.spouseName },
      { label: 'Contact Number', value: patient.contact },
      { label: 'Email Address', value: patient.email },
      { label: 'Address', value: patient.address },
      { label: 'Referrer', value: patient.referrer },
      { label: 'Registration Date', value: formatDate(patient.createdAt) }
    ];

    createSectionTable('PATIENT INFORMATION', patientData);

    // Medical History - Tabular Format
    if (patient.history) {
      const medicalHistoryData = [
        { label: 'Chronic/Past Diseases', value: patient.history.diseases },
        { label: 'Bowel Habits', value: patient.history.bowels },
        { label: 'Sleep Quality/Issues', value: patient.history.sleep },
        { label: 'Addiction (Smoking, Alcohol, etc.)', value: patient.history.addiction },
        { label: 'Known Allergies', value: patient.history.allergies },
        { label: 'Appetite Pattern', value: patient.history.hunger },
        { label: 'Urinary Habits/Issues', value: patient.history.urine },
        { label: 'Additional Notes', value: patient.history.notes }
      ];

      createSectionTable('MEDICAL HISTORY', medicalHistoryData);
    }

    // Clinical Summary Section - Tabular Format
    const clinicalSummaryData = [
      { label: 'Chief Complaints', value: patient.complaints },
      { label: 'Onset & Progress', value: patient.onsetProgress },
      { label: 'Diet Preferences', value: patient.dietPreferences },
      { label: 'Previous Illness', value: patient.previousIllness }
    ];

    createSectionTable('PATIENT CLINICAL SUMMARY', clinicalSummaryData);

    // Visit History
    if (patient.visits.length > 0) {
      addSectionHeader('VISIT HISTORY');

      patient.visits.forEach((visit, index) => {
        checkNewPage(20);
        doc.setFont('helvetica', 'bold');
        yPosition = addText(`Visit ${index + 1} - ${formatDate(visit.visitDate)}`, 20, yPosition);
        yPosition += 5;
        doc.setFont('helvetica', 'normal');

        addField('Complaints', visit.complaints, 5);
        addField('Diagnosis', visit.diagnosis, 5);
        addField('Notes', visit.notes, 5);
        yPosition += 5;
      });
    }

    // Case Studies - Complete Details
    if (patient.caseStudies.length > 0) {
      // New Page for Case Studies start
      doc.addPage();
      yPosition = 20;

      addSectionHeader('CASE STUDIES');

      patient.caseStudies.forEach((caseStudy, index) => {
        if (index > 0) checkNewPage(30);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        yPosition = addText(`Case Study ${index + 1} - ${formatDate(caseStudy.createdAt)}`, 20, yPosition);
        yPosition += 8;
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');

        // 1. Case History
        const caseHistoryData = [
          { label: 'Chief Complaints', value: caseStudy.complaints },
          { label: 'Onset & Progress', value: caseStudy.onsetProgress },
          { label: 'Detailed History', value: caseStudy.historyRaw },
          { label: 'Previous Illness', value: caseStudy.previousIllness },
        ];
        createSectionTable('CASE HISTORY', caseHistoryData);

        // 2. General Examination (Moved UP)
        if (caseStudy.generalExam) {
          const genExam = caseStudy.generalExam;
          const generalExamData = [
            { label: 'Height', value: genExam.heightCm ? `${genExam.heightCm} cm` : null },
            { label: 'Weight', value: genExam.weightKg ? `${genExam.weightKg} kg` : null },
            {
              label: 'BMI', value: genExam.heightCm && genExam.weightKg ?
                (genExam.weightKg / Math.pow(genExam.heightCm / 100, 2)).toFixed(1) : null
            },
            { label: 'Pulse Rate', value: genExam.pulse },
            { label: 'Blood Pressure', value: genExam.bp },
            { label: 'Temperature', value: genExam.temp ? `${genExam.temp}°C` : null },
            { label: 'Pallor', value: genExam.pallor ? 'Present' : genExam.pallor === false ? 'Absent' : null },
            { label: 'Icterus', value: genExam.icterus ? 'Present' : genExam.icterus === false ? 'Absent' : null },
            { label: 'Edema', value: genExam.edema ? 'Present' : genExam.edema === false ? 'Absent' : null },
            { label: 'Tongue Examination', value: genExam.tongue },
            { label: 'Prakruti (Constitution)', value: genExam.prakruti },
            { label: 'Dhatu Assessment', value: genExam.dhatu },
            { label: 'Guna Assessment', value: genExam.guna },
            { label: 'Additional Notes', value: genExam.notes }
          ];
          createSectionTable('GENERAL EXAMINATION', generalExamData);
        }

        // 3. Systemic Examination (Moved UP)
        if (caseStudy.systemicExam) {
          const sysExam = caseStudy.systemicExam;
          const systemicExamData = [
            { label: 'Respiratory System (RS)', value: sysExam.rs },
            { label: 'Cardiovascular System (CVS)', value: sysExam.csv },
            { label: 'Per Abdominal Examination (PA)', value: sysExam.pa },
            { label: 'Central Nervous System (CNS)', value: sysExam.cns },
            { label: 'ENT Examination', value: sysExam.ent },
            { label: 'Psychiatric Assessment (PSY)', value: sysExam.psy },
            { label: 'Local Examination', value: sysExam.localExam },
            { label: 'Current Medications', value: sysExam.currentMeds },
            { label: 'Systemic Diagnosis', value: sysExam.diagnosis }
          ];
          createSectionTable('SYSTEMIC EXAMINATION', systemicExamData);
        }

        // 4. Clinical Details & Management (Diet, Reports, Treatment, Medicines)
        const clinicalDetailsData = [
          { label: 'Laboratory Reports', value: caseStudy.reports },
          { label: 'Clinical Diagnosis', value: caseStudy.diagnosis },
          { label: 'Treatment Plan', value: caseStudy.treatmentPlan },
          { label: 'Medicines Prescribed', value: caseStudy.medicinesSummary },
          { label: 'Diet Details', value: caseStudy.dietDetails },
        ];
        createSectionTable('CLINICAL DETAILS & MANAGEMENT', clinicalDetailsData);

        // 5. Panchakarma
        if (caseStudy.panchakarmaDetails) {
          createPanchakarmaTable('PANCHAKARMA TREATMENT', caseStudy.panchakarmaDetails);
        }

        yPosition += 10;
      });
    }

    // Comprehensive Summary Section
    addSectionHeader('COMPREHENSIVE SUMMARY');

    // Patient Summary
    checkNewPage(20);
    doc.setFont('helvetica', 'bold');
    yPosition = addText('Patient Overview:', 20, yPosition);
    yPosition += 5;
    doc.setFont('helvetica', 'normal');

    const summaryText = `${patient.name} (${patient.regnNo}) is a ${patient.age || calculateAge(patient.dob) || 'age unknown'} year old ${patient.gender.toLowerCase()} patient who presented with ${patient.complaints || 'various complaints'}.`;
    yPosition = addText(summaryText, 20, yPosition);
    yPosition += 10;

    // Treatment Summary
    if (patient.caseStudies.length > 0) {
      const latestCaseStudy = patient.caseStudies[0];
      checkNewPage(15);
      doc.setFont('helvetica', 'bold');
      yPosition = addText('Latest Treatment Summary:', 20, yPosition);
      yPosition += 5;
      doc.setFont('helvetica', 'normal');

      if (latestCaseStudy.diagnosis) {
        yPosition = addText(`Diagnosis: ${latestCaseStudy.diagnosis}`, 20, yPosition);
        yPosition += 5;
      }

      if (latestCaseStudy.treatmentPlan) {
        yPosition = addText(`Treatment Plan: ${latestCaseStudy.treatmentPlan}`, 20, yPosition);
        yPosition += 5;
      }

      if (latestCaseStudy.medicinesSummary) {
        yPosition = addText(`Medications: ${latestCaseStudy.medicinesSummary}`, 20, yPosition);
        yPosition += 5;
      }
    }

    // Footer
    yPosition = pageHeight - 30;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Report Generated on: ${new Date().toLocaleDateString()}`, 20, yPosition);
    doc.text('Vedshree Medical Center - Complete Patient Report System', pageWidth / 2, yPosition, { align: 'center' });

    // Download the PDF
    const fileName = `Complete_Patient_Report_${patient.name.replace(/\s+/g, '_')}_${patient.regnNo}.pdf`;
    doc.save(fileName);
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <MenuBar userName="Doctor" />
        <main className="p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-64">
              <div className="text-lg">Loading patients...</div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <MenuBar userName="Doctor" />

      <main className="p-4 sm:p-6 md:p-8 animate-fade-in-up">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Patient Reports</h1>
              <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>Generate reports for patient consultations and treatments</p>
            </div>
            <button
              onClick={() => router.push('/doctor/patients/add')}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-emerald-500/25"
            >
              <Plus className="w-5 h-5" />
              Add Patient
            </button>
          </div>

          {/* Search & Filter */}
          <div className="backdrop-blur-sm rounded-xl border p-5 sm:p-6 mb-8" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Search & Filter</h2>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, reg number, contact..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                  style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
              <button className="px-6 py-3 border rounded-lg hover:bg-gray-700/50 transition-colors flex items-center justify-center gap-2" style={{ borderColor: 'var(--border-color)' }}>
                <Filter className="w-5 h-5" />
                Filter
              </button>
            </div>
          </div>

          {/* Patient Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPatients.map((patient, index) => (
              <div
                key={patient.id}
                className="backdrop-blur-sm rounded-xl border p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', animationDelay: `${index * 0.05}s` }}
              >
                {/* Patient Header */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {getInitials(patient.name)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {patient.name}
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      Reg No: {patient.regnNo}
                    </p>
                  </div>
                </div>

                {/* Patient Details */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {patient.gender} • {patient.age || calculateAge(patient.dob) || 'Age not specified'}
                    </span>
                  </div>

                  {patient.contact && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span style={{ color: 'var(--text-secondary)' }}>{patient.contact}</span>
                    </div>
                  )}

                  {patient.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span style={{ color: 'var(--text-secondary)' }}>{patient.email}</span>
                    </div>
                  )}

                  {patient.address && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span style={{ color: 'var(--text-secondary)' }} className="truncate">
                        {patient.address}
                      </span>
                    </div>
                  )}

                  {patient.complaints && (
                    <div className="text-sm">
                      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>Complaints:</span>
                      <p className="text-gray-400 mt-1 line-clamp-2">{patient.complaints}</p>
                    </div>
                  )}

                  {patient.visits.length > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span style={{ color: 'var(--text-secondary)' }}>
                        Last Visit: {formatDate(patient.visits[0].visitDate)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => router.push(`/doctor/patients/${patient.id}`)}
                    className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4 text-gray-400 hover:text-white" />
                  </button>
                  <button
                    onClick={() => generateReport(patient)}
                    className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="Generate Report"
                  >
                    <FileText className="w-4 h-4 text-gray-400 hover:text-emerald-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredPatients.length === 0 && !loading && (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                No patients found
              </h3>
              <p className="text-gray-400 mb-6">
                {searchTerm ? 'Try adjusting your search criteria' : 'No patients have been registered yet'}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => router.push('/doctor/patients/add')}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 flex items-center gap-2 mx-auto"
                >
                  <Plus className="w-5 h-5" />
                  Add First Patient
                </button>
              )}
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
