
import { useState } from "react";
import { getHashtags } from "../utils/hashtags";

import Anh from "../assets/images/Anh.png";
import Bao from "../assets/images/Bao.png";
import Nam from "../assets/images/Nam.png";
import Ha from "../assets/images/Ha.png";
import Lan from "../assets/images/Lan.png";
import Huy from "../assets/images/Huy.png";

const avatarImages = {
  "Nguyễn Minh Anh": Anh,
  "Trần Quốc Bảo": Bao,
  "Lê Hoài Nam": Nam,
  "Phạm Thu Hà": Ha,
  "Nguyễn Lan": Lan,
  "Nguyễn Lê Phương Huy": Huy,
};

const reactions = [
  { type: "like", emoji: "👍", label: "Thích" },
  { type: "love", emoji: "❤️", label: "Yêu thích" },
  { type: "haha", emoji: "😂", label: "Haha" },
  { type: "wow", emoji: "😮", label: "Wow" },
  { type: "sad", emoji: "😢", label: "Buồn" },
  { type: "angry", emoji: "😡", label: "Phẫn nộ" },
];

function PostCard({ post, onLike, onComment, onHashtagClick }) {
  const hashtags = getHashtags(post);
  const [showReactions, setShowReactions] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const comments = post.commentList || [];
  const [isExpanded, setIsExpanded] = useState(false);
  const submitComment = event => {
    event.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    onComment(post.id, text);
    setCommentText("");
  };
  const selectedReaction = reactions.find(
    item => item.type === post.reaction
  );
  const content = post.content || "";
  const isLongPost = content.length > 100;

  let displayedContent = content;

  if (isLongPost && !isExpanded) {
    displayedContent = content.slice(0, 100) + "...";
  }
  return (
    <article
      className="post-card"
      onMouseLeave={() => setShowReactions(false)}
    >

      {/* HEADER */}
      <div className="post-header">

{avatarImages[post.author] ? (
  <img
    className="post-avatar"
    src={avatarImages[post.author]}
    alt={post.author}
  />
) : (
  <span className="post-avatar api-avatar">
    API
  </span>
)}

        <div className="post-user-info">
          <strong>{post.author}</strong>
          <span>{post.time}</span>
          {post.category && (
            <span className="post-category">
              {post.category}
            </span>
          )}
        </div>

        <button className="post-more">⋯</button>

      </div>

      <div className="post-content">
        {displayedContent}

        {isLongPost && (
          <button
            className="read-more-button"
            onClick={() => setIsExpanded(prev => !prev)}
          >
            {isExpanded ? "Thu gọn" : "Xem thêm"}
          </button>
        )}
      </div>

      {hashtags.length > 0 && (
        <div className="post-hashtags" aria-label="Hashtag của bài viết">
          {hashtags.map(tag => (
            <button type="button" key={tag} onClick={() => onHashtagClick(tag)}
              aria-label={`Tìm bài viết có hashtag ${tag}`}>
              #{tag}
            </button>
          ))}
        </div>
      )}

      {post.location && (
        <p className="post-location">
          <a
            href={`https://www.openstreetmap.org/?mlat=${post.location.lat}&mlon=${post.location.lng}#map=16/${post.location.lat}/${post.location.lng}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            📍 {post.location.name} · {post.location.lat.toFixed(5)}, {post.location.lng.toFixed(5)}
          </a>
        </p>
      )}

      {/* STATS */}
      <div className="post-stats">
        <span>
          {selectedReaction?.emoji || "👍"} {post.likes} lượt thích
        </span>
      </div>

      <div className="post-divider"></div>

      {/* ACTIONS */}
      <div className="post-actions">

        {/* LIKE */}
        <div
          className="reaction-wrapper"
          onMouseEnter={() => setShowReactions(true)}
        >

          <button
            className={`like-button ${selectedReaction ? "liked" : ""}`}
            onClick={() => {
              if (selectedReaction) {
                onLike(post.id, null);
              } else {
                onLike(post.id, "like");
              }

              setShowReactions(false);
            }}
          >
            {selectedReaction
              ? `${selectedReaction.emoji} ${selectedReaction.label}`
              : "👍 Thích"}
          </button>

          {/* REACTION PICKER */}
          {showReactions && (
            <div className="reaction-picker">

              {reactions.map(reaction => (
                <button
                  key={reaction.type}
                  className="reaction-item"
                  title={reaction.label}
                  onClick={() => {
                    onLike(post.id, reaction.type);
                    setShowReactions(false);
                  }}
                >
                  {reaction.emoji}
                </button>
              ))}

            </div>
          )}

        </div>

        {/* COMMENT */}
        <button
          type="button"
          className="comment-button"
          onClick={() => setShowComments(prev => !prev)}
        >
          ♡ Bình luận ({comments.length})
        </button>

      </div>
      {showComments && (
        <div className="comment-section">
          {comments.map(comment => (
            <p className="comment-item" key={comment.id}>
              <strong>{comment.author}</strong> {comment.text}
            </p>
          ))}

          <form className="comment-form" onSubmit={submitComment}>
            <input
              type="text"
              placeholder="Viết bình luận..."
              value={commentText}
              onChange={event => setCommentText(event.target.value)}
            />
            <button type="submit" disabled={!commentText.trim()}>Gửi</button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
