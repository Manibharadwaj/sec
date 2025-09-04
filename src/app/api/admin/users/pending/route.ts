// src/app/api/admin/users/pending/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: { approved: false },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        approved: true,
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching pending users:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}