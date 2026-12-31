import { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Navigation from "./components/Navigation";
import HomePage from "./pages/HomePage";
import CreatePostPage from "./pages/CreatePostPage";
import MapPage from "./pages/MapPage";
import ProfilePage from "./pages/ProfilePage";
import AboutPage from "./pages/AboutPage";
import "./router.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ChatWindow from "./components/ChatWindow";
import FriendList from "./components/FriendList";
import MessageList from "./components/MessageList";
import { initialPosts } from "./data/posts";
import { getPosts, createPost } from "./services/postService";

import { profiles } from "./data/profiles";
import { matchesPostSearch } from "./utils/hashtags";
import {
  CHAT_STORAGE_KEY,
  conversationsFor,
  loadMessages,
} from "./utils/conversations";

function normalizeApiPosts(data) {
  const items = Array.isArray(data) ? data : data?.posts;
  if (!Array.isArray(items)) {
    throw new Error("Dữ liệu bài viết từ API không hợp lệ.");
  }

  return items.map((post) => {
    const authorId = post.authorId ?? post.userId;
    const profile = profiles.find((item) => item.id === authorId);
    return {
      ...post,
      id: String(post.id).startsWith("api-")
        ? String(post.id)
        : `api-${post.id}`,
      authorId,
      author:
        post.author ||
        profile?.name ||
        `Người dùng API${authorId ? " " + authorId : ""}`,
      content: post.content ?? post.body ?? post.title ?? "",
      category: post.category || "API mẫu",
      time: post.time || "Từ REST API",
      likes:
        Number(
          post.likes ??
            post.reactions?.likes ??
            (typeof post.reactions === "number" ? post.reactions : 0),
        ) || 0,
      liked: false,
      reaction: null,
      commentList: Array.isArray(post.commentList) ? post.commentList : [],
    };
  });
}

function App() {
  const [activeProfileId, setActiveProfileId] = useState(6);
  const activeProfile = profiles.find(
    (profile) => profile.id === activeProfileId,
  );
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [showFeed, setShowFeed] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [showMyPosts, setShowMyPosts] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [location, setLocation] = useState(null);
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showLikedPosts, setShowLikedPosts] = useState(false);
  // Trạng thái menu và cửa sổ chat
  const [selectedChat, setSelectedChat] = useState(null);

  const friends = profiles.filter((profile) => profile.id !== activeProfileId);

  const switchProfile = (event) => {
    setActiveProfileId(Number(event.target.value));
    setShowMyPosts(true);
    setShowLikedPosts(false);
    setShowFeed(true);
    setShowForm(true);
    setLocation(null);
    setSearchText("");
    setSelectedCategory("all");
    setSelectedChat(null);
  };

  // Tin nhắn giả lập ban đầu của từng người bạn
  const [messages, setMessages] = useState(() => {
    const seed = {
      1: [
        { id: 101, text: "Huy ơi!", sender: "friend", time: "08:20" },
        { id: 102, text: "Có chuyện gì hong?", sender: "me", time: "08:22" },
        {
          id: 103,
          text: "Hôm nay đi học không?",
          sender: "friend",
          time: "08:30",
        },
      ],
      2: [
        { id: 201, text: "Ê Huy", sender: "friend", time: "09:00" },
        {
          id: 202,
          text: "Gửi mình bài tập React với nhé!",
          sender: "friend",
          time: "09:15",
        },
      ],
      3: [
        {
          id: 301,
          text: "Chiều nay rảnh không?",
          sender: "friend",
          time: "10:00",
        },
        { id: 302, text: "Có nha!", sender: "me", time: "10:05" },
        { id: 303, text: "Ok cảm ơn nha!", sender: "friend", time: "10:06" },
      ],
      4: [
        {
          id: 401,
          text: "Bạn đang làm gì đó?",
          sender: "friend",
          time: "Hôm qua",
        },
      ],
      5: [
        {
          id: 501,
          text: "Chúc một ngày tốt lành 🌷",
          sender: "friend",
          time: "Hôm qua",
        },
      ],
    };
    const initialMessages = Object.entries(seed).flatMap(([friendId, chat]) =>
      chat.map(({ sender, ...message }) => ({
        ...message,
        senderId: sender === "me" ? 6 : Number(friendId),
        recipientId: sender === "me" ? Number(friendId) : 6,
      })),
    );
    try {
      return loadMessages(window.localStorage, initialMessages);
    } catch {
      return initialMessages;
    }
  });
  const [chatStorageError, setChatStorageError] = useState("");
  const conversations = conversationsFor(messages, activeProfileId);
  const handleAddPost = async (content, category, location) => {
    const data = await createPost(
      content,
      category,
      location,
      activeProfile.id,
    );

    const newPost = {
      id: crypto.randomUUID(),
      apiId: data.id,
      authorId: activeProfile.id,
      author: activeProfile.name,
      time: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      content: data.body ?? content,
      category: category,
      location,
      likes: 0,
      liked: false,
      reaction: null,
      commentList: [],
    };

    setPosts((prev) => [newPost, ...prev]);
    setSearchText("");
    setSelectedCategory("all");
    setShowMyPosts(false);
    setShowLikedPosts(false);
    setShowFeed(true);
    setLocation(null);
    navigate("/");
    return true;
  };
  const handleLike = (id, reactionType) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;

        const previousReaction =
          post.reactionsByProfile?.[activeProfileId] || null;
        const nextReaction =
          reactionType === previousReaction ? null : reactionType;
        return {
          ...post,
          reactionsByProfile: {
            ...post.reactionsByProfile,
            [activeProfileId]: nextReaction,
          },
          likes: Math.max(
            0,
            (post.likes || 0) +
              Number(Boolean(nextReaction)) -
              Number(Boolean(previousReaction)),
          ),
        };
      }),
    );
  };

  const handleComment = (id, text) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              commentList: [
                ...(post.commentList || []),
                {
                  id: crypto.randomUUID(),
                  authorId: activeProfileId,
                  author: activeProfile.name,
                  text,
                },
              ],
            }
          : post,
      ),
    );
  };
  const sendMessage = (text) => {
    if (!selectedChat || !text.trim()) return;
    const newMessage = {
      id: crypto.randomUUID(),
      text: text.trim(),
      senderId: activeProfileId,
      recipientId: selectedChat,
      time: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextMessages = [...messages, newMessage];
    setMessages(nextMessages);
    try {
      window.localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(nextMessages),
      );
      setChatStorageError("");
    } catch {
      setChatStorageError(
        "Tin nhắn vẫn còn trong phiên này, nhưng trình duyệt không lưu được để giữ sau khi tải lại trang.",
      );
    }
  };
  const displayedPosts = posts
    .map((post) => ({
      ...post,
      reaction: post.reactionsByProfile?.[activeProfileId] || null,
      liked: Boolean(post.reactionsByProfile?.[activeProfileId]),
    }))
    .filter((post) => {
      const isMyPost = post.authorId
        ? post.authorId === activeProfileId
        : post.author === activeProfile.name;

      const matchesSearch = matchesPostSearch(post, searchText);

      const matchesCategory =
        selectedCategory === "all" || post.category === selectedCategory;

      const matchesLiked = !showLikedPosts || post.liked === true;

      return (
        (!showMyPosts || isMyPost) &&
        matchesSearch &&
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
          const apiPosts = normalizeApiPosts(data);
          setPosts((current) => [
            ...current.filter((post) => !String(post.id).startsWith("api-")),
            ...apiPosts,
          ]);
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
  const activeFriend = friends.find((friend) => friend.id === selectedChat);
  const activeConversation =
    selectedChat !== null ? conversations[selectedChat] || [] : [];

  return (
    <>
      <Header />
      <Navigation />

      <main className="page social-layout">
        {/* SIDEBAR BÊN TRÁI */}
        <aside className="left-sidebar">
          <FriendList friends={friends} onSelect={setSelectedChat} />
          {chatStorageError && (
            <p role="status" className="form-error">
              {chatStorageError}
            </p>
          )}
          <MessageList
            friends={friends}
            conversations={conversations}
            selectedChat={selectedChat}
            onSelect={setSelectedChat}
          />
        </aside>

        {/* NỘI DUNG CHÍNH */}
        <section className="main-content">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  posts={displayedPosts}
                  totalPosts={posts.length}
                  onLike={handleLike}
                  onComment={handleComment}
                  loading={loading}
                  apiError={apiError}
                  showFeed={showFeed}
                  setShowFeed={setShowFeed}
                  showMyPosts={showMyPosts}
                  setShowMyPosts={setShowMyPosts}
                  showLikedPosts={showLikedPosts}
                  setShowLikedPosts={setShowLikedPosts}
                  searchText={searchText}
                  setSearchText={setSearchText}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                />
              }
            />
            <Route
              path="/create"
              element={
                <CreatePostPage
                  activeProfile={activeProfile}
                  onAddPost={handleAddPost}
                  initialLocation={location}
                  showForm={showForm}
                  setShowForm={setShowForm}
                />
              }
            />
            <Route
              path="/map"
              element={
                <MapPage location={location} onChooseLocation={setLocation} />
              }
            />
            <Route
              path="/profile"
              element={
                <ProfilePage
                  activeProfile={activeProfile}
                  profiles={profiles}
                  friendCount={friends.length}
                  onSwitchProfile={switchProfile}
                />
              }
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<p>Không tìm thấy trang.</p>} />
          </Routes>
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
