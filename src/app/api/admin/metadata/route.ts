import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const gradeId = searchParams.get("gradeId");
  const sectionId = searchParams.get("sectionId");

  if (!type) return NextResponse.json({ error: "Type is required" }, { status: 400 });

  try {
    switch (type) {
      case "grades":
        const grades = await prisma.grade.findMany({
          include: {
            sections: {
              include: {
                subjects: true,
                days: true,
                periods: true
              }
            }
          },
          orderBy: { id: "asc" },
        });
        return NextResponse.json(grades);

      case "sections":
        if (!gradeId) return NextResponse.json({ error: "gradeId required" }, { status: 400 });
        return NextResponse.json(
          await prisma.section.findMany({ where: { gradeId: Number(gradeId) } })
        );

      case "subjects":
        if (!sectionId) return NextResponse.json({ error: "sectionId required" }, { status: 400 });
        return NextResponse.json(
          await prisma.subject.findMany({
            where: { sectionId: Number(sectionId) },
            orderBy: { id: "asc" }
          })
        );

      case "days":
        if (!sectionId) return NextResponse.json({ error: "sectionId required" }, { status: 400 });
        return NextResponse.json(
          await prisma.day.findMany({
            where: { sectionId: Number(sectionId) },
            orderBy: { id: "asc" }
          })
        );

      case "periods":
        if (!sectionId) return NextResponse.json({ error: "sectionId required" }, { status: 400 });
        return NextResponse.json(
          await prisma.period.findMany({
            where: { sectionId: Number(sectionId) },
            orderBy: { id: "asc" }
          })
        );

      case "teachers":
        if (!sectionId) return NextResponse.json({ error: "sectionId required" }, { status: 400 });
        return NextResponse.json(
          await prisma.teacher.findMany({
            where: { sections: { some: { id: Number(sectionId) } } },
            orderBy: { id: "asc" }
          })
        );

      default:
        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { type, data } = await req.json();

  if (!type || !data) return NextResponse.json({ error: "Type and data required" }, { status: 400 });

  try {
    if (type === "grades") {
      const createdGrade = await prisma.grade.create({
        data: { name: data.name },
      });
      const gradeId = createdGrade.id;

      // Sections with nested creation of subjects, days, periods
      if (Array.isArray(data.sections)) {
        for (const s of data.sections) {
          if (s?.name) {
            const createdSection = await prisma.section.create({ data: { name: s.name, gradeId } });
            const sectionId = createdSection.id;

            // Subjects
            if (Array.isArray(s.subjects)) {
              for (const subj of s.subjects) {
                if (subj?.name) await prisma.subject.create({ data: { name: subj.name, sectionId, gradeId } });
              }
            }

            // Days
            if (Array.isArray(s.days)) {
              for (const d of s.days) {
                if (d?.name) await prisma.day.create({ data: { name: d.name, sectionId, gradeId } });
              }
            }

            // Periods
            if (Array.isArray(s.periods)) {
              for (const p of s.periods) {
                if (p?.number != null) await prisma.period.create({ data: { number: Number(p.number), sectionId, gradeId } });
              }
            }
          }
        }
      }

      const fullGrade = await prisma.grade.findUnique({
        where: { id: gradeId },
        include: {
          sections: {
            include: {
              subjects: true,
              days: true,
              periods: true
            }
          }
        },
      });

      return NextResponse.json(fullGrade, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid type for POST" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const { type, id, data } = await req.json();
  if (!type || !id || !data) return NextResponse.json({ error: "Type, id, and data required" }, { status: 400 });

  try {
    if (type === "grades") {
      const fullUpdatedGrade = await prisma.$transaction(async (tx) => {
        const updatedGrade = await tx.grade.update({
          where: { id: Number(id) },
          data: { name: data.name },
        });

        // Fetch existing section IDs
        const existingSections = await tx.section.findMany({
          where: { gradeId: Number(id) },
          select: { id: true },
        });
        const existingSectionIds = existingSections.map(s => s.id);
        const keptSectionIds: number[] = [];

        if (Array.isArray(data.sections)) {
          for (const s of data.sections) {
            let sectionId: number;
            if (s?.id) {
              await tx.section.update({ where: { id: Number(s.id) }, data: { name: s.name } });
              sectionId = Number(s.id);
            } else if (s?.name) {
              const createdSection = await tx.section.create({ data: { name: s.name, gradeId: Number(id) } });
              sectionId = createdSection.id;
            } else {
              continue;
            }
            keptSectionIds.push(sectionId);

            // Subjects
            const existingSubjects = await tx.subject.findMany({
              where: { sectionId: sectionId },
              select: { id: true },
            });
            const existingSubjectIds = existingSubjects.map(subj => subj.id);
            const keptSubjectIds: number[] = [];

            if (Array.isArray(s.subjects)) {
              for (const subj of s.subjects) {
                if (subj?.id) {
                  await tx.subject.update({ where: { id: Number(subj.id) }, data: { name: subj.name } });
                  keptSubjectIds.push(Number(subj.id));
                } else if (subj?.name) {
                  const createdSubject = await tx.subject.create({ data: { name: subj.name, gradeId: Number(id), sectionId } });
                  keptSubjectIds.push(createdSubject.id);
                }
              }
            }
            // Delete subjects not in keptSubjectIds
            const subjectsToDelete = existingSubjectIds.filter(sid => !keptSubjectIds.includes(sid));
            if (subjectsToDelete.length > 0) {
              await tx.subject.deleteMany({ where: { id: { in: subjectsToDelete } } });
            }

            // Days
            const existingDays = await tx.day.findMany({
              where: { sectionId: sectionId },
              select: { id: true },
            });
            const existingDayIds = existingDays.map(d => d.id);
            const keptDayIds: number[] = [];

            if (Array.isArray(s.days)) {
              for (const d of s.days) {
                if (d?.id) {
                  await tx.day.update({ where: { id: Number(d.id) }, data: { name: d.name } });
                  keptDayIds.push(Number(d.id));
                } else if (d?.name) {
                  const createdDay = await tx.day.create({ data: { name: d.name, gradeId: Number(id), sectionId } });
                  keptDayIds.push(createdDay.id);
                }
              }
            }
            // Delete days not in keptDayIds
            const daysToDelete = existingDayIds.filter(did => !keptDayIds.includes(did));
            if (daysToDelete.length > 0) {
              await tx.day.deleteMany({ where: { id: { in: daysToDelete } } });
            }

            // Periods
            const existingPeriods = await tx.period.findMany({
              where: { sectionId: sectionId },
              select: { id: true },
            });
            const existingPeriodIds = existingPeriods.map(p => p.id);
            const keptPeriodIds: number[] = [];

            if (Array.isArray(s.periods)) {
              for (const p of s.periods) {
                if (p?.id) {
                  await tx.period.update({ where: { id: Number(p.id) }, data: { number: Number(p.number) } });
                  keptPeriodIds.push(Number(p.id));
                } else if (p?.number != null) {
                  const createdPeriod = await tx.period.create({ data: { number: Number(p.number), gradeId: Number(id), sectionId } });
                  keptPeriodIds.push(createdPeriod.id);
                }
              }
            }
            // Delete periods not in keptPeriodIds
            const periodsToDelete = existingPeriodIds.filter(pid => !keptPeriodIds.includes(pid));
            if (periodsToDelete.length > 0) {
              await tx.period.deleteMany({ where: { id: { in: periodsToDelete } } });
            }
          }
        }

        // Delete sections not in keptSectionIds
        const sectionsToDelete = existingSectionIds.filter(sid => !keptSectionIds.includes(sid));
        if (sectionsToDelete.length > 0) {
          await tx.section.deleteMany({ where: { id: { in: sectionsToDelete } } });
        }

        return tx.grade.findUnique({
          where: { id: Number(id) },
          include: {
            sections: {
              include: {
                subjects: true,
                days: true,
                periods: true,
              },
            },
          },
        });
      });

      return NextResponse.json(fullUpdatedGrade);
    }

    return NextResponse.json({ error: "Invalid type for PUT" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { type, id } = await req.json();
  if (!type || !id) return NextResponse.json({ error: "Type and id required" }, { status: 400 });

  try {
    switch (type) {
      case "grades":
        await prisma.grade.delete({ where: { id: Number(id) } });
        break;
      case "sections":
        await prisma.section.delete({ where: { id: Number(id) } });
        break;
      case "subjects":
        await prisma.subject.delete({ where: { id: Number(id) } });
        break;
      case "days":
        await prisma.day.delete({ where: { id: Number(id) } });
        break;
      case "periods":
        await prisma.period.delete({ where: { id: Number(id) } });
        break;
      default:
        return NextResponse.json({ error: "Invalid type for DELETE" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}