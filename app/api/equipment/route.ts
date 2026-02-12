import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/app/generated/prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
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

    // Create the equipment
    const equipment = await prisma.equipment.create({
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
        message: 'Equipment added successfully',
        equipment: {
          id: equipment.id,
          name: equipment.name,
          quantity: equipment.quantity,
          rate: equipment.rate
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error adding equipment:', error);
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
    const equipments = await prisma.equipment.findMany({
      where: {
        deletedAt: null
      },
      orderBy: {
        createdAt: 'desc'
      },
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

    return NextResponse.json({ equipments }, { status: 200 });

  } catch (error) {
    console.error('Error fetching equipments:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
