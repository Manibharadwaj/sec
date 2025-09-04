import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    let { email, password, role } = body;

    if (!email || !password || !role) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    role = role.toUpperCase();

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        teacher: true,
        student: true,
        admin: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 401 });
    }

    if (role === 'TEACHER' && !user.teacher?.approved) {
      return NextResponse.json({ error: 'Account not approved' }, { status: 401 });
    }

    if (role === 'STUDENT' && !user.student?.approved) {
      return NextResponse.json({ error: 'Account not approved' }, { status: 401 });
    }

    // For ADMIN, no approval check needed

    if (user.role.toUpperCase() !== role) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    let name = user.name || '';
    if (role === 'TEACHER' && user.teacher?.name) name = user.teacher.name;
    if (role === 'STUDENT' && user.student?.name) name = user.student.name;
    if (role === 'ADMIN' && user.admin?.name) name = user.admin.name;

    return NextResponse.json({
      message: 'Login successful',
      user: { id: user.id, email: user.email, role, name },
    });
  } catch (err) {
    console.error('[LOGIN_ERROR]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}