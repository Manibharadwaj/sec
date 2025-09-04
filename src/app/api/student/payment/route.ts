import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { id, paymentAmount } = await req.json(); // paymentAmount is number

    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) return NextResponse.json({ error: 'Student not found' }, { status: 404 });

    const newAmountPaid = student.amountPaid + paymentAmount;
    const fee = student.feeAmount || 0;

    let newStatus = 'Unpaid';
    if (newAmountPaid >= fee) newStatus = 'Paid';
    else if (newAmountPaid > 0) newStatus = 'PartiallyPaid';

    const updated = await prisma.student.update({
      where: { id },
      data: {
        amountPaid: newAmountPaid,
        feeStatus: newStatus,
      },
    });

    return NextResponse.json(updated);
  } catch (e) {
    console.error('Payment error:', e);
    return NextResponse.json({ error: 'Failed to apply payment' }, { status: 500 });
  }
}