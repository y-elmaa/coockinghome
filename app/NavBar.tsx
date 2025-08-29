"use client";

import { useSession } from "next-auth/react";
import React, { useState, useRef, useCallback } from "react";
import { FaRegCommentDots } from "react-icons/fa";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import ChatPopup from "../app/components/ChatPopup";

interface User {
  id: string;
  name: string;
  image?: string;
}

interface MessageSummary {
  user: User;
  lastMessage: string;
  unreadCount: number;
}

const NavBar = () => {
  const { status, data: session } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [chatUser, setChatUser] = useState<User | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch messages using React Query
  const { data: messagesSummary = [] } = useQuery<MessageSummary[]>({
    queryKey: ["messagesSummary", session?.user?.id],
    queryFn: async () => {
      if (!session?.user?.id) return [];
      const res = await axios.get(`/api/messages/summary?userId=${session.user.id}`);
      return res.data;
    },
    enabled: !!session?.user?.id,
    refetchInterval: 5000, // Poll every 5 seconds
  });

  const totalUnread = messagesSummary.reduce((acc, m) => acc + m.unreadCount, 0);

  const getPrivateChannelId = useCallback((user1: string, user2: string) => {
    return user1 < user2 ? `private-${user1}-${user2}` : `private-${user2}-${user1}`;
  }, []);

  const handleSelectUser = (user: User) => {
    setChatUser(user);
    setDropdownOpen(false);
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="navbar bg-base-100 shadow-sm px-4">
      <div className="flex-1">
        <a className="btn btn-ghost text-xl">daisyUI</a>
      </div>

      <div className="flex gap-2 items-center">
        <input
          type="text"
          placeholder="Search"
          className="input input-bordered w-24 md:w-auto"
        />

        {/* Messages */}
        <div className="relative" ref={dropdownRef}>
          <button
            className="btn btn-ghost btn-circle relative"
            onClick={() => setDropdownOpen((prev) => !prev)}
          >
            <FaRegCommentDots size={20} />
            {totalUnread > 0 && (
              <span className="badge badge-xs badge-primary absolute -top-1 -right-1">
                {totalUnread}
              </span>
            )}
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-base-100 rounded-box shadow-lg z-50">
              <ul className="menu menu-sm p-2">
                {messagesSummary.length === 0 ? (
                  <li className="px-2 py-1 text-gray-500">No messages</li>
                ) : (
                  messagesSummary.map((msg) => (
                    <li key={msg.user.id}>
                      <button
                        className="flex items-center gap-2 w-full"
                        onClick={() => handleSelectUser(msg.user)}
                      >
                        {msg.user.image && (
                          <img
                            src={msg.user.image}
                            alt={msg.user.name}
                            className="w-6 h-6 rounded-full"
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-semibold">{msg.user.name}</p>
                          <p className="text-xs text-gray-500 truncate">
                            {msg.lastMessage}
                          </p>
                        </div>
                        {msg.unreadCount > 0 && (
                          <span className="badge badge-primary badge-xs">
                            {msg.unreadCount}
                          </span>
                        )}
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </div>

        {/* User profile */}
        <div className="dropdown dropdown-end">
          <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
            <div className="w-10 rounded-full">
              <img alt="User Avatar" src={session?.user?.image!} />
            </div>
          </div>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-50 mt-3 w-52 p-2 shadow"
          >
            <li>
              <a className="justify-between">
                Profile
                <span className="badge">New</span>
              </a>
            </li>
            <li>
              <a>Settings</a>
            </li>
            <li>
              {status === "unauthenticated" && <a href="api/auth/signin">Login</a>}
              {status === "authenticated" && <a href="api/auth/signout">Logout</a>}
            </li>
          </ul>
        </div>
      </div>

      {/* Chat popup */}
      {chatUser && session?.user && (
        <ChatPopup
          open
          onClose={() => setChatUser(null)}
          user={chatUser}
          channelId={getPrivateChannelId(session.user.id, chatUser.id)}
        />
      )}
    </div>
  );
};

export default NavBar;
