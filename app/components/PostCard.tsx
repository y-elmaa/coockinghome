"use client";
import React, { useState, useEffect } from "react";
import { FaRegThumbsUp, FaRegCommentDots, FaShare } from "react-icons/fa";
import CommentModal from "./CommentModal";
import ChatPopup from "./ChatPopup";
import { useSession } from "next-auth/react";

const PostCard: React.FC = () => {
  const { data: session } = useSession();
  const [posts, setPosts] = useState<any[]>([]);
  const [showModal, setShowModal] = useState<any | null>(null);
  const [openChat, setOpenChat] = useState(false);

  // Fetch posts
  useEffect(() => {
    const loadPosts = async () => {
      const res = await fetch("/api/posts");
      const data = await res.json();
      setPosts(data);
    };
    loadPosts();
  }, []);

  const toggleLike = async (postId: string) => {
    if (!session?.user?.id) return; // must be logged in
 
    const res = await fetch("/api/likes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId, userId: session.user.id }),
    });
    const { liked } = await res.json();

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likes: liked
                ? [...p.likes, { userId: session.user.id }]
                : p.likes.filter((l: any) => l.userId !== session.user.id),
            }
          : p
      )
    );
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
                onClick={() => setOpenChat(true)}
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
              disabled={!session?.user}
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
      {openChat && (
        <ChatPopup
          open={openChat}
          onClose={() => setOpenChat(false)}
          user={posts[0]?.author}
        />
      )}
    </>
  );
};

export default PostCard;
