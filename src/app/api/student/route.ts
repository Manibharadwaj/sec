// src/app/api/student/route.ts
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';

// ✅ Utility: Send error response
function errorResponse(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** =========================
 * GET all students
 * ========================= */
export async function GET() {
  try {
    const students = await prisma.student.findMany({
      orderBy: { createdAt: 'desc' }, // newest first
    });
    return NextResponse.json(students);
  } catch (error) {
    console.error('GET /api/student error:', error);
  }
}

/** =========================
 * CREATE student
 * ========================= */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      roll,
      phone,
      parent,
      feeAmount,
      feeStatus,
      dueDate,
      email,
      password,
      sectionId,
    } = body;

    // ✅ Required field checks
    if (!name || !roll || !sectionId) {
      return errorResponse('Missing required student details');
    }

    const parsedFeeAmount = parseInt(feeAmount);
    if (isNaN(parsedFeeAmount) || parsedFeeAmount < 0) {
      return errorResponse('Invalid feeAmount');
    }

    if (!sectionId) return errorResponse('Missing sectionId');

    const data: any = {
      name,
      roll,
      phone: phone ? String(phone) : null,
      parent: parent || null,
      feeAmount: parsedFeeAmount,
      amountPaid: 0,
      feeStatus: feeStatus ?? 'Unpaid',
      sectionId: Number(sectionId),
      dueDate: dueDate ? new Date(dueDate) : null,
    };

    if (email && password) {  
      const hashedPassword = await bcrypt.hash(password, 10);
      data.user = {
        create: {
          name,
          email,
          password: hashedPassword,
          role: 'STUDENT',
          approved: true,
          status: 'APPROVED',
        },
      };
    }

    const newStudent = await prisma.student.create({
      data,
    });

    return NextResponse.json(newStudent, { status: 201 });
  } catch (error) {
    console.error('POST /api/student error:', error);
    return errorResponse('Failed to create student', 500);
  }
}

/** =========================
 * UPDATE student
 * ========================= */
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const {
      id,
      name,
      roll,
      phone,
      parent,
      feeAmount,
      amountPaid, // Payment made in this update
      feeStatus,  // Optional manual override
      dueDate,
      sectionId,
    } = body;

    if (!id) return errorResponse('Missing student id');

    const existing = await prisma.student.findUnique({ where: { id } });
    if (!existing) return errorResponse('Student not found', 404);

    const data: any = {};
    let currentFeeAmount = existing.feeAmount;

    // Editable fields
    if (name !== undefined) data.name = name;
    if (roll !== undefined) data.roll = roll;
    if (phone !== undefined) data.phone = String(phone);
    if (parent !== undefined) data.parent = parent;

    // Update feeAmount first (if provided)
    if (feeAmount !== undefined) {
      const parsedFeeAmount = parseInt(feeAmount);
      if (isNaN(parsedFeeAmount) || parsedFeeAmount < 0) {
        return errorResponse('Invalid feeAmount');
      }
      data.feeAmount = parsedFeeAmount;
      currentFeeAmount = parsedFeeAmount;
    }

    // Due date
    if (dueDate !== undefined) {
      data.dueDate = dueDate ? new Date(dueDate) : null;
    }

    // Update section relation
    if (sectionId !== undefined) {
      data.section = { connect: { id: Number(sectionId) } };
    }

    // Handle payment
    if (amountPaid !== undefined) {
      const paymentInt = parseInt(amountPaid);
      if (isNaN(paymentInt) || paymentInt <= 0) {
        return errorResponse('Invalid amountPaid');
      }

      const updatedPaid = existing.amountPaid + paymentInt;
      const cappedPaid = Math.min(updatedPaid, currentFeeAmount);
      data.amountPaid = cappedPaid;

      // Auto status update
      if (cappedPaid >= currentFeeAmount) {
        data.feeStatus = 'Paid';
      } else if (cappedPaid > 0) {
        data.feeStatus = 'Partial';
      } else {
        data.feeStatus = 'Unpaid';
      }
    } else if (feeStatus !== undefined) {
      // Manual override
      data.feeStatus = feeStatus;
    }

    const updated = await prisma.student.update({
      where: { id },
      data,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/student error:', error);
    return errorResponse('Failed to update student', 500);
  }
}

/** =========================
 * DELETE student
 * ========================= */
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();

    if (!id) return errorResponse('Missing student id');

    // Find the student to get userId
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) return errorResponse('Student not found', 404);

    // Delete the parent user (will cascade delete the student)
    await prisma.user.delete({ where: { id: student.userId } });

    return NextResponse.json({ message: `Student ${id} and associated user deleted` });
  } catch (error) {
    console.error('DELETE /api/student error:', error);
    return errorResponse('Failed to delete student', 500);
  }
}