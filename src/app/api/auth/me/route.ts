import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import {
  getSession,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request);

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findById(session.userId).lean();

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        user: {
          userId: user._id.toString(),
          name: user.name,
          email: user.email,
          profileImage: user.profileImage || "",
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("GET ME ERROR:", error);
    return NextResponse.json(
      { message: "Failed to fetch profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession(request);

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, profileImage } = body;

    if (!name?.trim()) {
      return NextResponse.json(
        { message: "Full name is required." },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      return NextResponse.json(
        { message: "Name must be between 2 and 80 characters." },
        { status: 400 }
      );
    }

    await connectDB();

    const updateFields: { name: string; profileImage?: string } = {
      name: cleanName,
    };

    if (typeof profileImage === "string") {
      updateFields.profileImage = profileImage.trim();
    }

    const updatedUser = await User.findByIdAndUpdate(
      session.userId,
      updateFields,
      { new: true, runValidators: true }
    ).lean();

    if (!updatedUser) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const refreshedSession = {
      userId: updatedUser._id.toString(),
      name: updatedUser.name,
      email: updatedUser.email,
      profileImage: updatedUser.profileImage || "",
    };

    const newToken = await createSessionToken(refreshedSession, true);

    const response = NextResponse.json(
      {
        message: "Profile updated successfully.",
        user: {
          ...refreshedSession,
          createdAt: updatedUser.createdAt,
          updatedAt: updatedUser.updatedAt,
        },
      },
      { status: 200 }
    );

    setSessionCookie(response, newToken, true);
    return response;
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);
    return NextResponse.json(
      { message: "Failed to update profile." },
      { status: 500 }
    );
  }
}
