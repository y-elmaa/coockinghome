'use client'
import { Dialog, DialogBackdrop } from "@headlessui/react";
import React, { useState } from "react";
import Avatar from "../components/Avatar";
import FeatureButton from "../components/FeatureButton";
import { useSession } from "next-auth/react";

export default function CreatePost() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePost = async () => {
    if (!session?.user?.id || !content.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          authorId: session.user.id,
        }),
      });
      if (!res.ok) throw new Error("Failed to create post");
      setContent(""); // clear textarea
      setIsOpen(false); // close modal
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="place-items-center bg-base-100 pt-4 ">
      <div className="p-4 md:p-6 shadow-md bg-white dark:bg-gray-800 rounded-lg">
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            <Avatar src={session?.user?.image} />
          </div>
          <div
            className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full cursor-pointer"
            onClick={() => setIsOpen(true)}
          >
            <h3 className="md:text-lg text-gray-500 dark:text-gray-300">
              What's on your mind, {session?.user?.name || "User"}?
            </h3>
          </div>
        </div>
        <hr className="mt-3 mb-3 border-gray-300 dark:border-gray-600" />
        <div className="grid grid-cols-3 gap-1">
          <FeatureButton text="Live video" imageBgPosition="0px 0px" />
          <FeatureButton text="Photo/Video" imageBgPosition="0px -225px" />
          <FeatureButton text="Feeling/Activity" imageBgPosition="0px -25px" />
        </div>
      </div>

      {/* create post dialog  */}
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="fixed z-10 inset-0 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <DialogBackdrop className="fixed inset-0 bg-black opacity-20" />
          <div className="relative bg-white dark:bg-gray-800 w-96 rounded-lg">
            <div className="flex justify-center relative border-b border-gray-300 dark:border-gray-700">
              <Dialog.Title className="py-4 text-xl font-bold text-gray-900 dark:text-gray-100">
                Create Post
              </Dialog.Title>
              <div className="absolute right-0 p-2">
                <button
                  className="bg-gray-200 dark:bg-gray-700 p-2 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-full text-gray-500 dark:text-gray-300"
                  onClick={() => setIsOpen(false)}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <Dialog.Description>
              <div className="my-2 px-4 flex items-center space-x-2">
                <Avatar src={session?.user?.image} />
                <div>
                  <span className="font-bold text-sm text-gray-900 dark:text-gray-100">
                    {session?.user?.name || "User"}
                  </span>
                </div>
              </div>

              <div className="px-4 py-2">
                <div className="mb-4">
                  <textarea
                    className="w-full placeholder-gray-700 dark:placeholder-gray-300 text-xl focus:outline-none bg-transparent text-gray-900 dark:text-gray-100"
                    rows={6}
                    placeholder={`What's on your mind, ${session?.user?.name || "User"}?`}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                </div>

                <div className="my-2 px-4">
                  <button
                    className="text-center w-full py-2 rounded-lg bg-blue-500 text-white disabled:opacity-50"
                    disabled={!content.trim() || !session?.user || loading}
                    onClick={handlePost}
                  >
                    {loading ? "Posting..." : "Post"}
                  </button>
                </div>
              </div>
            </Dialog.Description>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
