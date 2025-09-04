// src/app/api/admin/users/approve/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.status === "REJECTED") {
      return NextResponse.json({ error: "Cannot approve a rejected user" }, { status: 400 });
    }

    // Update User to approved and set status APPROVED
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        approved: true,
        status: "APPROVED",
      },
    });

    // Create role-specific records
    if (user.role === "STUDENT") {
      const pendingData = user.pendingData || {};
      const sectionId = pendingData.sectionId ? Number(pendingData.sectionId) : null;

      if (!sectionId) {
        return NextResponse.json(
          { error: "SectionId is required for approving a student" },
          { status: 400 }
        );
      }

      const studentData = {
        name: pendingData.name,
        roll: pendingData.roll,
        phone: pendingData.phone,
        parent: pendingData.parent,
        idProofUrl: pendingData.idProofUrl,
      };

      console.log("Approving student with data:", studentData, "sectionId:", sectionId);

      await prisma.student.upsert({
        where: { userId: user.id },
        update: { ...studentData, sectionId },
        create: {
          ...studentData,
          feeAmount: 0,
          amountPaid: 0,
          feeStatus: "Unpaid",
          userId: user.id,
          sectionId,
        },
      });
    }

    if (user.role === "TEACHER") {
      await prisma.teacher.upsert({
        where: { userId: user.id },
        update: {
          ...(user.pendingData || {}),
          status: "ACTIVE",
        },
        create: {
          ...(user.pendingData || {}),
          email: user.email,
          status: "ACTIVE",
          user: {
            connect: { id: user.id },
          },
        },
      });
    }

    if (user.role === "ADMIN") {
      await prisma.admin.upsert({
        where: { userId: user.id },
        update: {
          ...(user.pendingData || {}),
        },
        create: {
          ...(user.pendingData || {}),
          user: {
            connect: { id: user.id },
          },
        },
      });
    }

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Approval error:", error);
    return NextResponse.json({ error: "Failed to approve user" }, { status: 500 });
  }
}