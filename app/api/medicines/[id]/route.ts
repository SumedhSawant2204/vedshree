import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/app/generated/prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;

    const medicine = await prisma.medicine.findUnique({
      where: { id },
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

    if (!medicine) {
      return NextResponse.json(
        { message: 'Medicine not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(medicine, { status: 200 });

  } catch (error) {
    console.error('Error fetching medicine:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;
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

    // Update the medicine
    const medicine = await prisma.medicine.update({
      where: { id },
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
        message: 'Medicine updated successfully',
        medicine
      },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('Error updating medicine:', error);
    
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
      return NextResponse.json(
        { message: 'Medicine not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;

    // Soft delete by setting deletedAt timestamp
    const medicine = await prisma.medicine.update({
      where: { id },
      data: { deletedAt: new Date() }
    });

    return NextResponse.json(
      { message: 'Medicine deleted successfully', medicine },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('Error deleting medicine:', error);
    
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
      return NextResponse.json(
        { message: 'Medicine not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
