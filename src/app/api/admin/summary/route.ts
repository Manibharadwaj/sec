// app/api/admin/summary/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // ✅ FIXED import

export async function GET() {
  try {
    const students = await prisma.student.count();
    const teachers = await prisma.teacher.count();

    const feesCollected = await prisma.student.aggregate({
      _sum: {
        amountPaid: true,
      },
    });

    return NextResponse.json({
      students,
      teachers,
      feesCollected: feesCollected._sum.amountPaid ?? 0,
    });
  } catch (error) {
    console.error('Summary fetch error:', error);
    return NextResponse.json({ error: 'Failed to load summary' }, { status: 500 });
  }
}