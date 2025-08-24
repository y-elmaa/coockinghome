"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

const CommentModal = ({
  post,
  onClose,
}: {
  post: any;
  onClose: () => void;
}) => {
  const { data: session } = useSession();
  const [allComments, setAllComments] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState(10);
  const [newComment, setNewComment] = useState("");

  // Fetch comments when modal opens
  useEffect(() => {
    const loadComments = async () => {
      const res = await fetch(`/api/posts?id=${post.id}`);
      const data = await res.json();
      setAllComments(data.comments || []);
    };
    loadComments();
  }, [post.id]);

  const handleShowMore = () => {
    setVisibleCount((prev) => prev + 10);
  };

  const handleAddComment = async () => {
    if (!session?.user?.id) return; // not logged in
    if (newComment.trim() === "") return;

    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId: post.id,
        authorId: session.user.id, // from NextAuth
        content: newComment,
      }),
    });

    const comment = await res.json();
    setAllComments([comment, ...allComments]);
    setNewComment("");
    setVisibleCount((prev) => prev + 1); // auto show
  };

  const visibleComments = allComments.slice(0, visibleCount);
  const hasMore = visibleCount < allComments.length;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-4 w-full max-w-md relative max-h-[90vh] overflow-y-auto">
        <button
          className="absolute top-2 right-2 text-red-500"
          onClick={onClose}
        >
          ✕
        </button>

        {/* Post */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <img src={post.author.image} className="w-8 h-8 rounded-full" />
            <span className="font-semibold">{post.author.name}</span>
          </div>
          <p>{post.content}</p>
          {post.image && <img src={post.image} className="rounded mt-2" />}
        </div>

        {/* Comments */}
        <div>
          <h3 className="font-semibold mb-2">Comments</h3>
          <div className="max-h-60 overflow-y-auto space-y-2 pr-2 transition-all duration-300">
            {visibleComments.map((c) => (
              <div key={c.id} className="border-b pb-1">
                <span className="font-medium">{c.author?.name}</span>:{" "}
                {c.content}
              </div>
            ))}
          </div>

          {hasMore && (
            <button
              onClick={handleShowMore}
              className="text-blue-600 mt-2 text-sm hover:underline"
            >
              Show more comments
            </button>
          )}
        </div>

        {/* Add Comment */}
        {session?.user && (
          <div className="mt-4 border-t pt-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Write a comment..."
                className="flex-1 border rounded px-3 py-1 text-sm focus:outline-none"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
              />
              <button
                onClick={handleAddComment}
                className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
              >
                Post
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentModal;
