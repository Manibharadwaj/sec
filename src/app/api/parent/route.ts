// app/api/parent/route.ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      select: {
        id: true,
        name: true,        // studentName
        parent: true,      // parentName stored on Student
        phone: true,       // phone stored on Student
      },
    });

    const parentsView = students.map((s) => ({
      id: s.id,
      parentName: s.parent || "—",
      phone: s.phone ? String(s.phone) : "—",
      studentName: s.name,
      studentId: s.id,
    }));

    return NextResponse.json(parentsView);
  } catch (err) {
    console.error("GET /api/parent error:", err);
    return NextResponse.json({ error: "Failed to fetch parents" }, { status: 500 });
  }
}