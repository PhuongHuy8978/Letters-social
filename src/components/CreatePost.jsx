import { useState } from "react";

function CreatePost({ avatar, onAddPost }) {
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

    await onAddPost(content.trim(), category);

    setContent("");
    setCategory("");
    setSuccess("Đăng bài viết thành công!");
  } catch (error) {
    setError(error.message);
  } finally {
    setSubmitting(false);
  }
};

  return (
    <form className="create-post" onSubmit={handleSubmit}>
      <div className="create-post-heading">
        <img src={avatar} alt="Avatar" />
        <h3>Tạo bài viết mới</h3>
      </div>

      <textarea
        placeholder="Huy ơi, bạn đang nghĩ gì?"
        value={content}
        onChange={event => setContent(event.target.value)}
        rows={4}
      />

      <select
        className="category-select"
        aria-label="Chủ đề bài viết"
        value={category}
        onChange={event => setCategory(event.target.value)}
      >
        <option value="">-- Chọn chủ đề --</option>
        <option value="Học tập">Học tập</option>
        <option value="Công nghệ">Công nghệ</option>
        <option value="Giải trí">Giải trí</option>
        <option value="Đời sống">Đời sống</option>
      </select>

      {error && (
        <p className="form-error">{error}</p>
      )}

      {success && (
        <p className="form-success">{success}</p>
      )}

      <button type="submit" disabled={submitting}>
        {submitting ? "Đang đăng bài..." : "+ Đăng bài viết"}
      </button>
      </form>
  );
}

export default CreatePost;