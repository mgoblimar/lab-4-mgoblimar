import { prisma } from "@/prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/mail";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log("Verification Send Error: No session found.");
      return new Response("Unauthorized: No session", { status: 401 });
    }

    if (!session.user?.id || !session.user.email) {
      console.log("Verification Send Error: Session found but user data missing.", session.user);
      return new Response("Unauthorized: Missing user data", { status: 401 });
    }

    const userId = session.user.id;
    const email = session.user.email;

    console.log(`Attempting to send verification email to: ${email}`);

    // Check if already verified
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (user?.emailVerified) {
      console.log(`User ${email} is already verified.`);
      return NextResponse.json({ message: "Email already verified" }, { status: 400 });
    }

    // Generate Token
    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Save to User
    await prisma.user.update({
      where: { id: userId },
      data: {
        verificationToken: token,
        verificationTokenExpiry: expiry
      }
    });

    console.log(`Token generated for ${email}, calling sendVerificationEmail...`);
    // Send Email
    await sendVerificationEmail(email, token);
    console.log(`Verification email successfully sent to ${email}`);

    return NextResponse.json({ message: "Verification email sent" });
  } catch (error) {
    console.error("Verification email send error:", error);
    return new Response("Failed to send verification email", { status: 500 });
  }
}
