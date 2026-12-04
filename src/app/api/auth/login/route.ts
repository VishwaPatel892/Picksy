import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { createSessionToken, setSessionCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, rememberMe } = body;

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    await connectDB();

    const user = await User.findOne({ email: cleanEmail }).select("+password");

    if (!user) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const sessionUser = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      profileImage: user.profileImage || "",
    };

    const remember = Boolean(rememberMe);
    const token = await createSessionToken(sessionUser, remember);

    const response = NextResponse.json(
      {
        message: "Logged in successfully.",
        user: sessionUser,
      },
      { status: 200 }
    );

    setSessionCookie(response, token, remember);

    return response;
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json(
      { message: "Failed to log in. Please try again." },
      { status: 500 }
    );
  }
}
