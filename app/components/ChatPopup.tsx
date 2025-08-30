"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@/app/hooks/useChat";
import axios from "axios";

interface User {
  id: string;
  name: string;
  image?: string;
}

interface ChatPopupProps {
  open: boolean;
  onClose: () => void;
  user: User;
  channelId: string;
}

const ChatPopup: React.FC<ChatPopupProps> = ({ open, onClose, user, channelId }) => {
  const { messages, setMessages } = useChat(channelId);
  const [input, setInput] = useState("");

  // Fetch existing messages when popup opens
  useEffect(() => {
    if (!open) return;

    const fetchMessages = async () => {
      try {
        const res = await axios.get(`/api/messages?channelId=${channelId}`);
        setMessages(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchMessages();
  }, [open, channelId, setMessages]);

  const sendMessage = async () => {
    if (!input.trim() || !user) return;

    try {
      const res = await axios.post("/api/messages", {
        content: input,
        userId: user.id,
        channelId,
      });
      setMessages((prev) => [...prev, res.data]);
      setInput("");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="chat-popup"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-4 right-4 w-80 shadow-lg rounded-lg border border-gray-300 bg-base-100 z-50"
        >
          {/* Header */}
          <div className="flex justify-between items-center bg-blue-600 text-white px-3 py-2 rounded-t-lg">
            <span>Chat with {user.name}</span>
            <button onClick={onClose}>✖</button>
          </div>

          {/* Messages */}
          <div className="h-64 p-3 overflow-y-auto text-sm flex flex-col gap-1">
            {messages.map((msg: any) => (
              <div key={msg.id} className={msg.userId === user.id ? "text-right" : ""}>
                <span
                  className={`px-2 py-1 rounded inline-block ${
                    msg.userId === user.id ? "bg-blue-500 text-white" : "bg-gray-900"
                  }`}
                >
                  {msg.content}
                </span>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="flex border-t">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 text-sm outline-none"
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage} className="px-4 text-blue-600">
              Send
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatPopup;
