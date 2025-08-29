"use client";
import React, { useState } from "react";
import { FaRegThumbsUp, FaRegCommentDots, FaShare } from "react-icons/fa";
import CommentModal from "./CommentModal";
import ChatPopup from "./ChatPopup";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

// Types
interface Author {
  id: string;
  name: string;
  image: string;
}

interface Like {
  userId: string;
}

interface Comment {
  id: string;
  content: string;
}

interface Post {
  id: string;
  author: Author;
  content: string;
  image?: string;
  createdAt: string;
  likes: Like[];
  comments: Comment[];
}
function getPrivateChannelId(user1: string, user2: string) {
  return user1 < user2
    ? `private-${user1}-${user2}`
    : `private-${user2}-${user1}`;
}
const PostCard: React.FC = () => {
  const { data: session } = useSession();
  const [showModal, setShowModal] = useState<Post | null>(null);
  const [openChat, setOpenChat] = useState(false);
  const queryClient = useQueryClient();
  const [chatUser, setChatUser] = useState<Author | null>(null);

  // Fetch posts with auto refetch
  const { data: posts = [] } = useQuery<Post[]>({
    queryKey: ["posts"],
    queryFn: async () => {
      const res = await axios.get("/api/posts");
      return res.data;
    },
    refetchInterval: 5000, // auto refresh every 5s
  });

  // Like mutation
  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      if (!session?.user?.id) return;
      const res = await axios.post("/api/likes", {
        postId,
        userId: session.user.id,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] }); // refresh posts
    },
  });

  const toggleLike = (postId: string) => {
    if (!session?.user?.id) return;
    likeMutation.mutate(postId);
  };

  return (
    <>
      {posts.map((post) => (
        <div
          key={post.id}
          className="dark:bg-gray-800 rounded-xl shadow-md p-4 w-full max-w-xl mx-auto mt-6"
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            <img
              src={post.author.image}
              alt={post.author.name}
              className="w-10 h-10 rounded-full"
            />
            <div>
              <p
                className="font-semibold cursor-pointer text-blue-600 hover:underline"
                onClick={() => setChatUser(prev => prev?.id === post.author.id ? null : post.author)}

              >
                {post.author.name}
              </p>
              <span className="text-sm text-gray-500">
                {new Date(post.createdAt).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Content */}
          <p className="mb-3">{post.content}</p>
          {post.image && (
            <img src={post.image} alt="Post" className="rounded-lg mb-3" />
          )}

          {/* Actions */}
          <div className="flex justify-around border-t pt-3 text-gray-600">
            <button
              className="flex items-center gap-1"
              onClick={() => toggleLike(post.id)}
              disabled={!session?.user || likeMutation.isPending}
            >
              <FaRegThumbsUp /> {post.likes.length} Like
            </button>
            <button
              className="flex items-center gap-1"
              onClick={() => setShowModal(post)}
            >
              <FaRegCommentDots /> {post.comments.length} Comment
            </button>
            <button className="flex items-center gap-1">
              <FaShare /> Share
            </button>
          </div>
        </div>
      ))}

      {/* Comment Modal */}
      {showModal && (
        <CommentModal post={showModal} onClose={() => setShowModal(null)} />
      )}

      {/* Chat Popup */}
      
      {chatUser && session?.user && (
    <ChatPopup
      open={!!chatUser}
      onClose={() => setChatUser(null)}
      user={chatUser}
      channelId={getPrivateChannelId(session.user.id, chatUser.id)}
    />
  )}
    </>
  );
};

export default PostCard;
