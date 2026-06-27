import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password, name } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name: name || null,
        },
      });

      await tx.profile.create({
        data: {
          userId: user.id,
          preferredChunkSize: 500,
          preferredK: 3,
        },
      });

      await tx.progress.create({
        data: {
          userId: user.id,
          docsUploadedCount: 0,
          queriesAskedCount: 0,
          stepsInspectedCount: 0,
        },
      });

      return user;
    });

    return NextResponse.json(
      { message: "Registration successful", userId: result.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration endpoint error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
