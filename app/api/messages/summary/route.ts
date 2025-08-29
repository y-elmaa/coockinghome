// app/api/messages/summary/route.ts
import { NextResponse } from "next/server";
import prisma from "@/prisma/client";

// GET /api/messages/summary?userId=...
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

    // 1. Get all channels where this user received messages
    const channels = await prisma.channel.findMany({
      where: {
        messages: { some: { userId: { not: userId } } }, // messages sent by others
      },
      include: {
        messages: {
          where: { userId: { not: userId } },
          include: { user: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    // 2. Build a summary per user
    const summaryMap: Record<string, { user: any; lastMessage: string; unreadCount: number }> = {};

    channels.forEach((channel) => {
      channel.messages.forEach((msg) => {
        if (!summaryMap[msg.user.id]) {
          summaryMap[msg.user.id] = {
            user: { id: msg.user.id, name: msg.user.name, image: msg.user.image },
            lastMessage: msg.content,
            unreadCount: 1,
          };
        } else {
          summaryMap[msg.user.id].unreadCount += 1;
        }
      });
    });

    const summary = Object.values(summaryMap);

    return NextResponse.json(summary);
  } catch (error) {
    console.error("Error fetching message summary:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
