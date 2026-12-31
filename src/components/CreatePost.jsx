import { useState } from "react";
import MapLocation from "./MapLocation";

function CreatePost({ avatar, authorName, onAddPost, initialLocation = null }) {
  const [location, setLocation] = useState(initialLocation);
  const [showMap, setShowMap] = useState(false);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess("");

    if (submitting) return;

    if (!content.trim()) {
      setError("Vui lòng nhập nội dung bài viết!");
      return;
    }

    if (!category) {
      setError("Vui lòng chọn chủ đề!");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await onAddPost(content.trim(), category, location);

      setContent("");
      setCategory("");
      setLocation(null);
      setShowMap(false);
      setSuccess("Đăng bài viết thành công!");
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <form className="create-post" onSubmit={handleSubmit}>
        <div className="create-post-heading">
          <img src={avatar} alt={authorName} />
          <h3>Đăng bài với tên {authorName}</h3>
        </div>

        <textarea
          placeholder="Bạn đang nghĩ gì?"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={4}
        />

        <select
          className="category-select"
          aria-label="Chủ đề bài viết"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">-- Chọn chủ đề --</option>
          <option value="Học tập">Học tập</option>
          <option value="Công nghệ">Công nghệ</option>
          <option value="Giải trí">Giải trí</option>
          <option value="Đời sống">Đời sống</option>
        </select>

        <div className="post-location-picker">
          <button
            type="button"
            disabled={submitting}
            aria-expanded={showMap}
            onClick={() => setShowMap((value) => !value)}
          >
            {showMap
              ? "Đóng bản đồ"
              : location
                ? "📍 Đổi vị trí"
                : "📍 Thêm vị trí"}
          </button>
          {location && (
            <div className="post-location">
              <span>
                📍 {location.name} ({location.lat.toFixed(5)},{" "}
                {location.lng.toFixed(5)})
              </span>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setLocation(null);
                  setShowMap(false);
                }}
              >
                Gỡ vị trí
              </button>
            </div>
          )}
        </div>

        {error && <p className="form-error">{error}</p>}

        {success && <p className="form-success">{success}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Đang đăng bài..." : "+ Đăng bài viết"}
        </button>
      </form>
      {showMap && !submitting && (
        <MapLocation
          initialLocation={location}
          onSelect={(selected) => {
            setLocation(selected);
            setShowMap(false);
          }}
        />
      )}
    </div>
  );
}

export default CreatePost;
