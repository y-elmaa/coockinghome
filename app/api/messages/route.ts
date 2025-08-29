import { NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: Request) {
  try {
    const { content, userId, channelId } = await req.json();

    // Create channel if it doesn't exist
    await prisma.channel.upsert({
      where: { id: channelId },
      update: {},
      create: { id: channelId, name: `Private chat ${channelId}` },
    });

    const message = await prisma.message.create({
      data: { content, userId, channelId },
      include: { user: true },
    });

    // trigger pusher event
    await pusherServer.trigger(`chat-${channelId}`, "new-message", message);

    return NextResponse.json(message);
  } catch (err) {
    console.error("Error in POST /api/messages:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
export async function GET(req: Request) {
  const url = new URL(req.url);
  const channelId = url.searchParams.get("channelId");
  if (!channelId) return NextResponse.json([], { status: 400 });

  const messages = await prisma.message.findMany({
    where: { channelId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(messages);
}