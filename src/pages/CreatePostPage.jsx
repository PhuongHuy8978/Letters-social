import CreatePost from "../components/CreatePost";

export default function CreatePostPage({
  activeProfile,
  onAddPost,
  initialLocation,
  showForm,
  setShowForm,
}) {
  return (
    <section>
      <h2>Đăng bài mới</h2>
      <div className="create-post-control">
        <button onClick={() => setShowForm((prev) => !prev)}>
          {showForm ? "− Ẩn biểu mẫu" : "+ Tạo bài viết mới"}
        </button>
      </div>
      {showForm && (
        <CreatePost
          key={activeProfile.id}
          avatar={activeProfile.avatar}
          authorName={activeProfile.name}
          initialLocation={initialLocation}
          onAddPost={onAddPost}
        />
      )}
    </section>
  );
}
