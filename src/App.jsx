
import { useEffect, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
// them anh
import Huy from "./assets/images/Huy.png";
import Anh from "./assets/images/Anh.png";
import Bao from "./assets/images/Bao.png";
import Nam from "./assets/images/Nam.png";
import Ha from "./assets/images/Ha.png";
import Lan from "./assets/images/Lan.png";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);

  const friends = [
    { id: 1, name: "Nguyễn Minh Anh", avatar: Anh },
    { id: 2, name: "Trần Quốc Bảo", avatar: Bao },
    { id: 3, name: "Lê Hoài Nam", avatar: Nam },
    { id: 4, name: "Phạm Thu Hà", avatar: Ha },
    { id: 5, name: "Nguyễn Lan", avatar: Lan }
  ];

function handleLike(id) {
  setPosts(prev =>
    prev.map(post =>
      post.id === id
        ? {
            ...post,
            liked: !post.liked,
            likes: post.liked
              ? post.likes - 1
              : post.likes + 1
          }
        : post
    )
  );
}

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />

      <main className="page">

        {/* TRANG CÁ NHÂN */}
        <section className="profile-card">

          <div className="cover-photo">
            <span className="cover-decoration">♡</span>
          </div>

          <div className="profile-info">

            <div className="avatar-wrapper">
              <div className="profile-avatar">
                <img src={Huy} alt="Ảnh đại diện Huy" />
              </div>
            </div>

            <div className="profile-details">
              <h2>Huy <span>♡</span></h2>
              <p>🌷 Sinh viên - Ứng dụng Web</p>
              <span>{friends.length} bạn bè</span>
            </div>

          </div>

        <div className="friends-section">

            <div className="friends-title">
              <h3>♡ Bạn bè</h3>
              <span>{friends.length} người bạn</span>
            </div>

            <div className="friends-list">

              {friends.map(friend => (
                <div className="friend-item" key={friend.id}>

                  <div className="friend-avatar">
                    <img
                      src={friend.avatar}
                      alt={friend.name}
                    />
                  </div>

                  <p>{friend.name}</p>

                </div>
              ))}

            </div>

          </div>

        </section>

        <div className="feed-control">
          <button onClick={() => setShowFeed(prev => !prev)}>
            {showFeed ? "♡ Ẩn bảng tin" : "♡ Hiện bảng tin"}
          </button>
        </div>

        {showFeed && (
          <NewsFeed
            posts={posts}
            onLike={handleLike}
          />
        )}

      </main>

      <Footer />
    </>
  );
}

export default App;
