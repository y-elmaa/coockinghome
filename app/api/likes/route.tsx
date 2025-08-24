import prisma from "@/prisma/client";
import { NextResponse } from "next/server";

// Toggle Like
export async function POST(req: Request) {
  const { postId, userId } = await req.json();

  const existing = await prisma.like.findUnique({
    where: { userId_postId: { userId, postId } },
  });

  if (existing) {
    await prisma.like.delete({
      where: { userId_postId: { userId, postId } },
    });
    return NextResponse.json({ liked: false });
  } else {
    await prisma.like.create({
      data: { userId, postId },
    });
    return NextResponse.json({ liked: true });
  }
}
