import prisma from "@/prisma/client";
import { NextResponse } from "next/server";

// GET all posts
export async function GET() {
  const posts = await prisma.post.findMany({
    include: {
      author: true,
      comments: { include: { author: true } },
      likes: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(posts);
}

// CREATE new post
export async function POST(req: Request) {
  const { authorId, content } = await req.json();

  const post = await prisma.post.create({
    data: { authorId, content },
  });

  return NextResponse.json(post);
}
