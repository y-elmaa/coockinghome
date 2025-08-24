import Image from "next/image";
import CreatePost from "./newpost/page";
import PostCard from "./components/PostCard";

export default function Home() {
  return (
    <>
    
    <CreatePost/>
    <PostCard/>
    </>
  );
}
