import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface User {
  name: string;
}

interface ChatPopupProps {
  open: boolean;
  onClose: () => void;
  user?: User;
}

const ChatPopup: React.FC<ChatPopupProps> = ({ open, onClose, user }) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="chat-popup"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-4 right-4 w-80  shadow-lg rounded-lg border border-gray-300"
        >
          {/* Header */}
          <div className="flex justify-between items-center bg-blue-600 text-white px-3 py-2 rounded-t-lg">
            <span>Chat with {user?.name}</span>
            <button onClick={onClose}>✖</button>
          </div>

          {/* Messages */}
          <div className="h-64 p-3 overflow-y-auto text-sm">
            <div className="mb-2">
              <span className="bg-gray-500 px-2 py-1 rounded">Hello 👋</span>
            </div>
            <div className="text-right">
              <span className="bg-blue-500 text-white px-2 py-1 rounded">Hi!</span>
            </div>
          </div>

          {/* Input */}
          <div className="flex border-t">
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 text-sm outline-none"
            />
            <button className="px-4 text-blue-600">Send</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatPopup;
