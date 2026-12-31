import NewsFeed from "../components/NewsFeed";
import SearchBox from "../components/SearchBox";

export default function HomePage({
  posts,
  totalPosts,
  onLike,
  onComment,
  loading,
  apiError,
  showFeed,
  setShowFeed,
  showMyPosts,
  setShowMyPosts,
  showLikedPosts,
  setShowLikedPosts,
  searchText,
  setSearchText,
  selectedCategory,
  setSelectedCategory,
}) {
  return (
    <section>
      <div className="feed-control">
        <button onClick={() => setShowFeed((prev) => !prev)}>
          {showFeed ? "♡ Ẩn bảng tin" : "♡ Hiện bảng tin"}
        </button>
      </div>
      {showFeed && (
        <>
          <div className="feed-filter">
            <button
              className={!showMyPosts && !showLikedPosts ? "filter-active" : ""}
              onClick={() => {
                setShowMyPosts(false);
                setShowLikedPosts(false);
              }}
            >
              ♡ Tất cả bài viết
            </button>
            <button
              className={showMyPosts ? "filter-active" : ""}
              onClick={() => {
                setShowMyPosts(true);
                setShowLikedPosts(false);
              }}
            >
              ♡ Bài viết của tôi
            </button>
            <button
              className={showLikedPosts ? "filter-active" : ""}
              onClick={() => {
                setShowMyPosts(false);
                setShowLikedPosts(true);
              }}
            >
              ♡ Bài đã tương tác
            </button>
          </div>

          <div className="post-search">
            <SearchBox
              className="post-search-input"
              placeholder="🔍 Tìm bài viết, tác giả hoặc #hashtag..."
              value={searchText}
              onChange={setSearchText}
            />
          </div>

          <div className="topic-filter">
            <label htmlFor="topic-filter">Lọc theo chủ đề:</label>
            <select
              id="topic-filter"
              className="category-select"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="all">Tất cả chủ đề</option>
              <option value="Học tập">Học tập</option>
              <option value="Công nghệ">Công nghệ</option>
              <option value="Giải trí">Giải trí</option>
              <option value="Đời sống">Đời sống</option>
              <option value="API mẫu">API mẫu</option>
            </select>
            <span>
              {posts.length}/{totalPosts} bài viết
            </span>
          </div>
          {loading ? (
            <p className="api-loading" role="status">
              Đang tải bài viết từ API...
            </p>
          ) : apiError ? (
            <p className="form-error" role="alert">
              {apiError}. Vẫn dùng dữ liệu mẫu.
            </p>
          ) : (
            <p className="form-success">Kết nối REST API thành công!</p>
          )}

          <NewsFeed
            posts={posts}
            onLike={onLike}
            onComment={onComment}
            onHashtagClick={(tag) => {
              setSearchText(`#${tag}`);
              setShowMyPosts(false);
              setShowLikedPosts(false);
              setSelectedCategory("all");
            }}
          />
        </>
      )}
    </section>
  );
}
