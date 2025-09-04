import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    // update the user status to REJECTED
    const rejectedUser = await prisma.user.update({
      where: { id: userId },
      data: { status: "REJECTED" },
    });

    return NextResponse.json(rejectedUser);
  } catch (error) {
    console.error("Error rejecting user:", error);
    return NextResponse.json({ error: "Failed to reject user" }, { status: 500 });
  }
}