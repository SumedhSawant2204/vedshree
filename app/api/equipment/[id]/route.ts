import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/app/generated/prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;

    const equipment = await prisma.equipment.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        rate: true,
        quantity: true,
        reorderLevel: true,
        description: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!equipment) {
      return NextResponse.json(
        { message: 'Equipment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(equipment, { status: 200 });

  } catch (error) {
    console.error('Error fetching equipment:', error);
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
      rate,
      quantity,
      reorderLevel,
      description
    } = body;

    // Validate required fields
    if (!name || rate === undefined || quantity === undefined) {
      return NextResponse.json(
        { message: 'Name, rate, and quantity are required fields' },
        { status: 400 }
      );
    }

    // Update the equipment
    const equipment = await prisma.equipment.update({
      where: { id },
      data: {
        name,
        rate: parseFloat(rate),
        quantity: parseInt(quantity),
        reorderLevel: reorderLevel ? parseInt(reorderLevel) : null,
        description: description || null,
      }
    });

    return NextResponse.json(
      { 
        message: 'Equipment updated successfully',
        equipment
      },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('Error updating equipment:', error);
    
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
      return NextResponse.json(
        { message: 'Equipment not found' },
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
    const equipment = await prisma.equipment.update({
      where: { id },
      data: { deletedAt: new Date() }
    });

    return NextResponse.json(
      { message: 'Equipment deleted successfully', equipment },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('Error deleting equipment:', error);
    
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
      return NextResponse.json(
        { message: 'Equipment not found' },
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
