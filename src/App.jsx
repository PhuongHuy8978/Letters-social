import { useEffect, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import SearchBox from "./components/SearchBox";
import ChatWindow from "./components/ChatWindow";
import FriendList from "./components/FriendList";
import MessageList from "./components/MessageList";
import ProfileCard from "./components/ProfileCard";
import { initialPosts } from "./data/posts";
import CreatePost from "./components/CreatePost";
import { getPosts, createPost } from "./services/postService";

import Huy from "./assets/images/Huy.png";
import Anh from "./assets/images/Anh.png";
import Bao from "./assets/images/Bao.png";
import Nam from "./assets/images/Nam.png";
import Ha from "./assets/images/Ha.png";
import Lan from "./assets/images/Lan.png";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [showFeed, setShowFeed] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [showMyPosts, setShowMyPosts] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showLikedPosts, setShowLikedPosts] = useState(false);
  // Trạng thái menu và cửa sổ chat
  const [selectedChat, setSelectedChat] = useState(null);

  const friends = [
    { id: 1, name: "Nguyễn Minh Anh", avatar: Anh },
    { id: 2, name: "Trần Quốc Bảo", avatar: Bao },
    { id: 3, name: "Lê Hoài Nam", avatar: Nam },
    { id: 4, name: "Phạm Thu Hà", avatar: Ha },
    { id: 5, name: "Nguyễn Lan", avatar: Lan }
  ];

  // Tin nhắn giả lập ban đầu của từng người bạn
  const [conversations, setConversations] = useState({
    1: [
      { id: 101, text: "Huy ơi!", sender: "friend", time: "08:20" },
      { id: 102, text: "Có chuyện gì hong?", sender: "me", time: "08:22" },
      { id: 103, text: "Hôm nay đi học không?", sender: "friend", time: "08:30" }
    ],
    2: [
      { id: 201, text: "Ê Huy", sender: "friend", time: "09:00" },
      { id: 202, text: "Gửi mình bài tập React với nhé!", sender: "friend", time: "09:15" }
    ],
    3: [
      { id: 301, text: "Chiều nay rảnh không?", sender: "friend", time: "10:00" },
      { id: 302, text: "Có nha!", sender: "me", time: "10:05" },
      { id: 303, text: "Ok cảm ơn nha!", sender: "friend", time: "10:06" }
    ],
    4: [
      { id: 401, text: "Bạn đang làm gì đó?", sender: "friend", time: "Hôm qua" }
    ],
    5: [
      { id: 501, text: "Chúc một ngày tốt lành 🌷", sender: "friend", time: "Hôm qua" }
    ]
  });
const handleAddPost = async (content, category) => {
  const data = await createPost(content, category);

  const newPost = {
    id: crypto.randomUUID(),
    apiId: data.id,
    author: "Nguyễn Lê Phương Huy",
    time: new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit"
    }),
    content: data.body,
    category: category,
    likes: 0,
    liked: false,
    reaction: null,
    commentList: []
  };

  setPosts(prev => [newPost, ...prev]);
  setSearchText("");
  setSelectedCategory("all");
};
  const handleLike = (id, reactionType) => {
    setPosts(prev =>
      prev.map(post => {
        if (post.id !== id) return post;

        if (reactionType === null || post.reaction === reactionType) {
          return {
            ...post,
            reaction: null,
            liked: false,
            likes: Math.max(0, (post.likes || 0) - 1)
          };
        }

        return {
          ...post,
          reaction: reactionType,
          liked: true,
          likes: post.reaction
            ? (post.likes || 0)
            : (post.likes || 0) + 1
        };
      })
    );
  };
  
    const handleComment = (id, text) => {
    setPosts(prev =>
      prev.map(post =>
        post.id === id
          ? {
              ...post,
              commentList: [
                ...(post.commentList || []),
                { id: Date.now(), author: "Huy", text }
              ]
            }
          : post
      )
    );
  };
  const sendMessage = text => {
  const newMessage = {
    id: Date.now(),
    text,
    sender: "me",
    time: new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit"
    })
  };

  setConversations(prev => ({
    ...prev,
    [selectedChat]: [...(prev[selectedChat] || []), newMessage]
  }));
};
const displayedPosts = posts.filter(post => {
  if (
  post.category === "API mẫu" &&
  selectedCategory !== "API mẫu"
) {
  return false;
}
  const isMyPost =
    post.author === "Nguyễn Lê Phương Huy";

  const matchesAuthor = String(post.author || "")
    .toLowerCase()
    .includes(searchText.toLowerCase());

  const matchesContent = String(post.content || "")
    .toLowerCase()
    .includes(searchText.toLowerCase());

  const matchesCategory =
    selectedCategory === "all" ||
    post.category === selectedCategory;

  const matchesLiked =
    !showLikedPosts || post.liked === true;

  return (
    (!showMyPosts || isMyPost) &&
    (matchesAuthor || matchesContent) &&
    matchesCategory &&
    matchesLiked
  );
});

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
  const controller = new AbortController();

  const fetchPosts = async () => {
    try {
      const data = await getPosts(controller.signal);

      if (!controller.signal.aborted) {
        console.log("Dữ liệu GET từ REST API:", data);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setApiError(error.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  fetchPosts();

  return () => controller.abort();
}, []);
  const activeFriend = friends.find(friend => friend.id === selectedChat);
  const activeConversation = selectedChat !== null
    ? conversations[selectedChat] || []
    : [];

  return (
    <>
      <Header />

      <main className="page social-layout">
        {/* SIDEBAR BÊN TRÁI */}
      <aside className="left-sidebar">
        <FriendList friends={friends} onSelect={setSelectedChat} />
        <MessageList
          friends={friends}
          conversations={conversations}
          selectedChat={selectedChat}
          onSelect={setSelectedChat}
        />
      </aside>

        {/* NỘI DUNG CHÍNH */}
        <section className="main-content">
          {/* TRANG CÁ NHÂN */}
          <ProfileCard avatar={Huy} friendCount={friends.length} />

          {/* ĐIỀU KHIỂN BẢNG TIN */}
          <div className="feed-control">
            <button onClick={() => setShowFeed(prev => !prev)}>
              {showFeed ? "♡ Ẩn bảng tin" : "♡ Hiện bảng tin"}
            </button>
          </div>

{showFeed && (
  <>
<div className="feed-filter">
  <button
    className={
      !showMyPosts && !showLikedPosts
        ? "filter-active"
        : ""
    }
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

    {showMyPosts && (
      <>
        <div className="create-post-control">
          <button onClick={() => setShowForm(prev => !prev)}>
            {showForm
              ? "− Ẩn biểu mẫu"
              : "+ Tạo bài viết mới"}
          </button>
        </div>

        {showForm && (
          <CreatePost
            avatar={Huy}
            onAddPost={handleAddPost}
          />
        )}
      </>
    )}

    <div className="post-search">
      <SearchBox
        className="post-search-input"
        placeholder="🔍 Tìm kiếm bài viết..."
        value={searchText}
        onChange={setSearchText}
      />
    </div>

<div className="topic-filter">
  <label htmlFor="topic-filter">
    Lọc theo chủ đề:
  </label>

  <select
    id="topic-filter"
    className="category-select"
    value={selectedCategory}
    onChange={event =>
      setSelectedCategory(event.target.value)
    }
  >
    <option value="all">Tất cả chủ đề</option>
    <option value="Học tập">Học tập</option>
    <option value="Công nghệ">Công nghệ</option>
    <option value="Giải trí">Giải trí</option>
    <option value="Đời sống">Đời sống</option>
  </select>
</div>
{loading ? (
  <p className="api-loading">
    Đang tải bài viết từ API...
  </p>
) : apiError ? (
  <p className="form-error">
    {apiError}
  </p>
) : (
  <p className="form-success">
    Kết nối REST API thành công!
  </p>
)}

<NewsFeed
  posts={displayedPosts}
  onLike={handleLike}
  onComment={handleComment}
/>
  </>
)}
        </section>
      </main>

{activeFriend && (
  <ChatWindow
    key={activeFriend.id}
    friend={activeFriend}
    messages={activeConversation}
    onSend={sendMessage}
    onClose={() => setSelectedChat(null)}
  />
)}
      <Footer />
    </>
  );
}

export default App;
