import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/app/generated/prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      employeeCode, 
      designation, 
      specialization, 
      isDoctor, 
      joiningDate, 
      phone, 
      email, 
      salaryBase,
      userId 
    } = body;

    if (!employeeCode || !designation) {
      return NextResponse.json(
        { message: 'Employee code and designation are required fields' },
        { status: 400 }
      );
    }

    const employee = await prisma.employee.create({
      data: {
        employeeCode,
        designation,
        specialization: specialization || null,
        isDoctor: isDoctor === 'true' || isDoctor === true,
        joiningDate: joiningDate ? new Date(joiningDate) : null,
        phone: phone || null,
        email: email || null,
        salaryBase: parseFloat(salaryBase) || 0,
        userId: userId || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          }
        }
      }
    });

    return NextResponse.json(
      { message: 'Employee added successfully', employee },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding employee:', error);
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
    const employees = await prisma.employee.findMany({
      where: {
        deletedAt: null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ employees }, { status: 200 });
  } catch (error) {
    console.error('Error fetching employees:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
