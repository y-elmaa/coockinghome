import React from "react";

interface AvatarProps {
  src?: string | null;
  size?: number; // optional, default size
  alt?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  size = 40,
  alt = "avatar",
}) => {
  return (
    <img
      src={src || "y"} // fallback if src is null
      alt={alt}
      className="rounded-full"
      style={{ width: size, height: size }}
    />
  );
};

export default Avatar;
