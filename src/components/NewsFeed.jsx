
import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, onLike, onComment, onHashtagClick }) {
  useEffect(() => {
    console.log("NewsFeed: effect setup");

    return () => {
      console.log("NewsFeed: effect cleanup");
    };
  }, []);

  return (
    <section className="feed">

      <h2>Bảng tin ({posts.length} bài viết)</h2>

      {posts.length > 0 ? (
        posts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            onLike={onLike}
            onComment={onComment}
            onHashtagClick={onHashtagClick}
          />
        ))
      ) : (
        <p className="empty-feed">
          Không tìm thấy bài viết nào!
        </p>
      )}

    </section>
  );
}

export default NewsFeed;
