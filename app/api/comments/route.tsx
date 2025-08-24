import prisma from "@/prisma/client";
import { NextResponse } from "next/server";

// Add comment
export async function POST(req: Request) {
  const { postId, authorId, content } = await req.json();

  const comment = await prisma.comment.create({
    data: { content, postId, authorId },
    include: { author: true },
  });

  return NextResponse.json(comment);
}
