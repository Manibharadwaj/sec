import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

const statusMap: Record<string, any> = {
  "Pending": "PENDING",
  "Active": "ACTIVE",
  "On Leave": "ON_LEAVE",
};

// ✅ GET all teachers
export async function GET() {
  try {
    const teachers = await prisma.teacher.findMany();
    return NextResponse.json(teachers);
  } catch (err) {
    console.error('Error fetching teachers:', err);
    return NextResponse.json({ error: 'Failed to fetch teachers' }, { status: 500 });
  }
}

// ✅ ADD a teacher
export async function POST(req: Request) {
  try {
    const { name, subject, status, email, phone, password } = await req.json();

    if (!name || !subject || !email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newTeacher = await prisma.teacher.create({
      data: {
        name,
        subject,
        status: status ?? "Pending",
        email,
        phone,
        user: password !== undefined ? {
          create: {
            email,
            password,
            role: "TEACHER",
            isApproved: false,
          },
        } : undefined,
      },
      include: {
        user: true,
      },
    });

    return NextResponse.json(newTeacher, { status: 201 });
  } catch (err) {
    console.error('Error adding teacher:', err);
    return NextResponse.json({ error: 'Failed to add teacher' }, { status: 500 });
  }
}

// ✅ UPDATE a teacher
export async function PUT(req: Request) {
  try {
    const { id, name, subject, status, email, phone, isApproved } = await req.json();

    if (!id) {
      return NextResponse.json({ error: 'Missing teacher ID' }, { status: 400 });
    }

    const updatedTeacher = await prisma.teacher.update({
      where: { id },
      data: {
        name,
        subject,
        status: statusMap[status],
        email,
        phone,
        user: {
          update: {
            email,
            isApproved,
          },
        },
      },
      include: {
        user: true,
      },
    });

    return NextResponse.json(updatedTeacher);
  } catch (err) {
    console.error('Error updating teacher:', err);
    return NextResponse.json({ error: 'Failed to update teacher' }, { status: 500 });
  }
}

// ✅ DELETE a teacher
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: 'Missing teacher ID' }, { status: 400 });
    }

    const teacherWithUser = await prisma.teacher.delete({
      where: { id },
      include: { user: true },
    });

    if (teacherWithUser.user) {
      await prisma.user.delete({
        where: { id: teacherWithUser.user.id },
      });
    }

    return NextResponse.json({ message: 'Teacher deleted' });
  } catch (err) {
    console.error('Error deleting teacher:', err);
    return NextResponse.json({ error: 'Failed to delete teacher' }, { status: 500 });
  }
}