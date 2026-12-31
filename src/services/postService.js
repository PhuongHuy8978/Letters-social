const API_URL = "https://jsonplaceholder.typicode.com/posts";

// GET: Lấy danh sách bài viết
export async function getPosts(signal) {
  const response = await fetch(API_URL, {
    method: "GET",
    signal
  });

  if (!response.ok) {
    throw new Error("Không thể lấy bài viết!");
  }

  const data = await response.json();

  return data.slice(0, 5).map(post => ({
    id: `api-${post.id}`,
    author: `Người dùng API #${post.userId}`,
    time: "Dữ liệu mẫu",
    content: post.title + "\n" + post.body,
    category: "API mẫu",
    likes: 0,
    liked: false,
    reaction: null,
    commentList: []
  }));
}

// POST: Gửi bài viết mới
export async function createPost(content, category, location = null, userId = 6) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      title: category,
      body: content,
      userId,
      location
    })
  });

  if (!response.ok) {
    throw new Error("Đăng bài viết thất bại!");
  }

  return await response.json();
}
