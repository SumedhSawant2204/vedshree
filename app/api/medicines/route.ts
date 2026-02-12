import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/app/generated/prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      name,
      codeName,
      dosageForm,
      dosageUnit,
      dosageStrength,
      rate,
      purchaseRate,
      type,
      quantity,
      reorderLevel,
      expiryDate
    } = body;

    // Validate required fields
    if (!name || rate === undefined || quantity === undefined) {
      return NextResponse.json(
        { message: 'Name, rate, and quantity are required fields' },
        { status: 400 }
      );
    }

    // Check if codeName already exists (if provided)
    if (codeName) {
      const existingMedicine = await prisma.medicine.findUnique({
        where: { codeName }
      });
      
      if (existingMedicine) {
        return NextResponse.json(
          { message: 'A medicine with this code name already exists' },
          { status: 400 }
        );
      }
    }

    // Create the medicine
    const medicine = await prisma.medicine.create({
      data: {
        name,
        codeName: codeName || null,
        dosageForm: dosageForm || null,
        dosageUnit: dosageUnit || null,
        dosageStrength: dosageStrength || null,
        rate: parseFloat(rate),
        purchaseRate: purchaseRate ? parseFloat(purchaseRate) : null,
        type: type || null,
        quantity: parseFloat(quantity),
        reorderLevel: reorderLevel ? parseFloat(reorderLevel) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
      }
    });

    return NextResponse.json(
      { 
        message: 'Medicine added successfully',
        medicine: {
          id: medicine.id,
          name: medicine.name,
          codeName: medicine.codeName,
          type: medicine.type,
          quantity: medicine.quantity,
          rate: medicine.rate
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error adding medicine:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest) {
  try {
    const medicines = await prisma.medicine.findMany({
      where: {
        deletedAt: null
      },
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        name: true,
        codeName: true,
        dosageForm: true,
        dosageUnit: true,
        dosageStrength: true,
        rate: true,
        purchaseRate: true,
        type: true,
        quantity: true,
        reorderLevel: true,
        expiryDate: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return NextResponse.json({ medicines }, { status: 200 });

  } catch (error) {
    console.error('Error fetching medicines:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
