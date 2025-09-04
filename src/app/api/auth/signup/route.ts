import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.userId) {
      // Signup flow
      const { name, email, password, role } = body;

      if (!name || !email || !password || !role) {
        return NextResponse.json({ error: 'Name, email, password, and role are required' }, { status: 400 });
      }

      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }

      const newUser = await prisma.user.create({
        data: {
          name,
          email,
          password,
          role,
          approved: false,
          status: "PENDING"
        }
      });

      return NextResponse.json(newUser);
    } else {
      // Approval flow
      const { userId } = body;

      // Find user by ID
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      if (user.approved) {
        return NextResponse.json({ error: 'User already approved' }, { status: 400 });
      }

      // Approve user
      const approvedUser = await prisma.user.update({
        where: { id: userId },
        data: { approved: true, status: "APPROVED" }
      });

      return NextResponse.json(approvedUser);
    }

  } catch (err) {
    console.error('Error:', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}