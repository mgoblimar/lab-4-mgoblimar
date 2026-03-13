import { prisma } from "@/prisma/client";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { token } = await req.json();

    if (!token) {
      return new Response("Token is required", { status: 400 });
    }

    // Find user with this token (even if expired, to give a better error message)
    const user = await prisma.user.findUnique({
      where: {
        verificationToken: token,
      },
    });

    if (!user) {
      // If no user has this token, check if the session user is ALREADY verified
      // Or if the link was simply already used (token cleared)
      return new Response("This link has already been used or is invalid.", { status: 400 });
    }

    // Check expiry
    if (user.verificationTokenExpiry && user.verificationTokenExpiry < new Date()) {
      return new Response("This verification link has expired. Please request a new one.", { status: 400 });
    }

    // Update user to verified
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        verificationToken: null,
        verificationTokenExpiry: null,
      },
    });

    return NextResponse.json({ message: "Email verified successfully" });
  } catch (error) {
    console.error("Verification confirmation error:", error);
    return new Response("Failed to verify email", { status: 500 });
  }
}
