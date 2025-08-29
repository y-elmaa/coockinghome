// hooks/useChat.ts
import { useEffect, useState } from "react";
import { pusherClient } from "@/lib/pusher";
import axios from "axios";

export function useChat(channelId: string) {
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    if (!channelId) return;

    // Fetch initial messages
    const fetchMessages = async () => {
      const res = await axios.get(`/api/messages?channelId=${channelId}`);
      setMessages(res.data);
    };
    fetchMessages();

    // Subscribe to Pusher
    const channel = pusherClient.subscribe(`chat-${channelId}`);
    channel.bind("new-message", (message: any) => {
      setMessages((prev) => {
        // prevent duplicates
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    });

    return () => {
      pusherClient.unsubscribe(`chat-${channelId}`);
    };
  }, [channelId]);

  return { messages, setMessages };
}
