import { NextResponse } from 'next/server';
import { PrismaClient } from '@/app/generated/prisma/client';
import { getSessionUser } from '@/app/lib/auth';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const user = await getSessionUser();
    if (
      !user ||
      (user.role !== 'EMPLOYEE' &&
        user.role !== 'ADMIN' &&
        user.role !== 'RECEPTION')
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Base where clause
    const whereClause: { deletedAt: null; assignedDoctorId?: string } = {
      deletedAt: null,
    };

    // If the user is a doctor/employee, only show their assigned patients
    if (user.role === 'EMPLOYEE') {
      whereClause.assignedDoctorId = user.id;
    }

    const patients = await prisma.patient.findMany({
      where: whereClause,
      include: {
        visits: {
          select: {
            id: true,
            visitDate: true,
            notes: true,
            complaints: true,
            diagnosis: true,
          },
          orderBy: {
            visitDate: 'desc',
          },
          take: 1, // Get only the latest visit
        },
        caseStudies: {
          select: {
            id: true,
            createdAt: true,
            complaints: true,
            onsetProgress: true,
            knownDiseases: true,
            knownAllergies: true,
            bowels: true,
            hunger: true,
            sleep: true,
            urine: true,
            addiction: true,
            historyRaw: true,
            dietDetails: true,
            previousIllness: true,
            familyHistory: true,
            menstrualHistory: true,
            obstetricHistory: true,
            reports: true,
            diagnosis: true,
            treatmentPlan: true,
            selectedDietPlan: true,
            medicinesSummary: true,
            panchakarmaDetails: true,
            investigationText: true,
            investigationFile: true,
            generalExam: {
              select: {
                heightCm: true,
                weightKg: true,
                pulse: true,
                bp: true,
                pallor: true,
                tongue: true,
                icterus: true,
                edema: true,
                temp: true,
                prakruti: true,
                dhatu: true,
                guna: true,
                notes: true,
              }
            },
            systemicExam: {
              select: {
                rs: true,
                csv: true,
                pa: true,
                cns: true,
                ent: true,
                psy: true,
                localExam: true,
                currentMeds: true,
                diagnosis: true,
                investigationAdvised: true,
              }
            }
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        appointments: {
          select: {
            createdAt: true,
            updatedAt: true,
            status: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
        },
        history: {
          select: {
            diseases: true,
            bowels: true,
            sleep: true,
            addiction: true,
            allergies: true,
            hunger: true,
            urine: true,
            notes: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ patients }, { status: 200 });
  } catch (error) {
    console.error('Error fetching patients:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patient, medicalHistory } = body;

    // Validate required fields
    if (!patient.name) {
      return NextResponse.json(
        { error: 'Patient name is required' },
        { status: 400 }
      );
    }

    // Generate registration number if not provided
    let regnNo = patient.regnNo;
    if (!regnNo) {
      // Get the latest patient to generate next regn number
      const latestPatient = await prisma.patient.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { regnNo: true }
      });
      
      if (latestPatient) {
        // Extract number from regnNo and increment
        const match = latestPatient.regnNo.match(/(\d+)$/);
        const nextNum = match ? parseInt(match[1]) + 1 : 1;
        regnNo = `REG${nextNum.toString().padStart(4, '0')}`;
      } else {
        regnNo = 'REG0001';
      }
    }

    // Create patient with medical history in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the patient
      const newPatient = await tx.patient.create({
        data: {
          regnNo,
          type: patient.type || 'GENERAL',
          referrer: patient.referrer,
          name: patient.name,
          spouseName: patient.spouseName,
          occupation: patient.occupation,
          dob: patient.dob ? new Date(patient.dob) : null,
          age: patient.age,
          gender: patient.gender || 'UNKNOWN',
          maritalStatus: patient.maritalStatus,
          address: patient.address,
          contact: patient.contact,
          email: patient.email,
          complaints: patient.complaints,
          onsetProgress: patient.onsetProgress,
          dietPreferences: patient.dietPreferences,
          previousIllness: patient.previousIllness,
        },
      });

      // Create medical history if provided
      if (medicalHistory) {
        await tx.medicalHistory.create({
          data: {
            patientId: newPatient.id,
            diseases: medicalHistory.diseases,
            bowels: medicalHistory.bowels,
            sleep: medicalHistory.sleep,
            addiction: medicalHistory.addiction,
            allergies: medicalHistory.allergies,
            hunger: medicalHistory.hunger,
            urine: medicalHistory.urine,
            notes: medicalHistory.notes,
          },
        });
      }

      return newPatient;
    });

    return NextResponse.json(
      { 
        message: 'Patient created successfully',
        patient: result 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating patient:', error);
    
    // Handle Prisma unique constraint errors
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'Registration number already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}