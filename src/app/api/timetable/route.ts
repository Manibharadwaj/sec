import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sectionId = searchParams.get("sectionId") ? Number(searchParams.get("sectionId")) : null;
    const teacherId = searchParams.get("teacherId") ? Number(searchParams.get("teacherId")) : null;

    let where: any = {};
    if (sectionId) where.sectionId = sectionId;
    if (teacherId) where.teacherId = teacherId;

    const rows = await prisma.timetable.findMany({
      where,
      orderBy: [{ sectionId: "asc" }, { dayId: "asc" }, { periodId: "asc" }],
      include: { section: true },
    });

    if (!sectionId && !teacherId) {
      const sections = Array.from(new Set(rows.map(r => r.section.id)));
      const gridBySection: Record<string, Record<number, Record<number, { subjectId: number; teacherId: number } | null>>> = {};

      sections.forEach(secId => {
        const sectionRows = rows.filter(r => r.section.id === secId);
        const grid: Record<number, Record<number, { subjectId: number; teacherId: number } | null>> = {};

        const allDays = [...new Set(sectionRows.map(r => r.dayId))];
        const allPeriods = [...new Set(sectionRows.map(r => r.periodId))];

        allDays.forEach(dayId => {
          if (!grid[dayId]) grid[dayId] = {};
          allPeriods.forEach(periodId => {
            grid[dayId][periodId] = null;
          });
        });

        sectionRows.forEach(r => {
          grid[r.dayId][r.periodId] = { subjectId: r.subjectId, teacherId: r.teacherId };
        });

        gridBySection[secId.toString()] = grid;
      });

      return NextResponse.json({ gridBySection, sections: rows.map(r => r.section) });
    }

    return NextResponse.json(rows);
  } catch (err) {
    console.error("GET /api/timetable error:", err);
    return bad("Failed to load timetable", 500);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { sectionId, dayId, periodId, subjectId, teacherId } = body;

    if (!sectionId || !dayId || !periodId || !subjectId || !teacherId) return bad("Missing required fields");

    const section = await prisma.section.findUnique({ where: { id: sectionId } });
    if (!section) return bad("Invalid sectionId");

    const day = await prisma.day.findUnique({ where: { id: dayId } });
    if (!day || day.sectionId !== sectionId) return bad("Invalid dayId for section");

    const period = await prisma.period.findUnique({ where: { id: periodId } });
    if (!period || period.sectionId !== sectionId) return bad("Invalid periodId for section");

    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject || subject.sectionId !== sectionId) return bad("Invalid subjectId for section");

    const teacher = await prisma.teacher.findUnique({ where: { id: teacherId } });
    if (!teacher) return bad("Invalid teacherId");

    try {
      const row = await prisma.timetable.upsert({
        where: { sectionId_dayId_periodId: { sectionId, dayId, periodId } },
        create: { sectionId, dayId, periodId, subjectId, teacherId },
        update: { subjectId, teacherId },
      });
      return NextResponse.json(row, { status: 201 });
    } catch (e: any) {
      if (e?.code === "P2002") {
        if (e.meta?.target?.includes("teacherId")) {
          return bad("Teacher is already assigned at this time slot", 409);
        }
        if (e.meta?.target?.includes("sectionId_dayId_periodId")) {
          return bad("This section already has a slot assigned at this day and period", 409);
        }
        return bad("Unique constraint violation", 409);
      }
      throw e;
    }
  } catch (err) {
    console.error("POST /api/timetable error:", err);
    return bad("Failed to save slot", 500);
  }
}

export async function DELETE(req: Request) {
  try {
    const url = new URL(req.url);
    const searchParams = url.searchParams;

    let sectionId = searchParams.get("sectionId") ? Number(searchParams.get("sectionId")) : null;
    let dayId = searchParams.get("dayId") ? Number(searchParams.get("dayId")) : null;
    let periodId = searchParams.get("periodId") ? Number(searchParams.get("periodId")) : null;

    if (!sectionId || !dayId || !periodId) {
      try {
        const body = await req.json();
        sectionId = sectionId || body.sectionId;
        dayId = dayId || body.dayId;
        periodId = periodId || body.periodId;
      } catch {}

    }

    if (!sectionId || !dayId || !periodId) return bad("Missing required fields for deletion");

    await prisma.timetable.deleteMany({
      where: { sectionId, dayId, periodId },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/timetable error:", err);
    return bad("Failed to clear slot", 500);
  }
}