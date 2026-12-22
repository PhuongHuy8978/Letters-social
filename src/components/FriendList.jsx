import { useState } from "react";
import SearchBox from "./SearchBox";

function FriendList({ friends, onSelect }) {
  const [searchFriend, setSearchFriend] = useState("");
  const filteredFriends = friends.filter(friend =>
    friend.name.toLowerCase().includes(searchFriend.toLowerCase())
  );

  return (
    <section className="sidebar-card">
      <div className="sidebar-heading">
        <h3>♡ Bạn bè</h3>
        <span>{friends.length} người</span>
      </div>

      <SearchBox
        className="friend-search"
        placeholder="🔍 Tìm kiếm bạn bè..."
        value={searchFriend}
        onChange={setSearchFriend}
      />

      <div className="sidebar-friends">
        {filteredFriends.length > 0 ? (
          filteredFriends.map(friend => (
            <button type="button" className="sidebar-friend" key={friend.id} onClick={() => onSelect(friend.id)}>
              <span className="sidebar-avatar">
                <img src={friend.avatar} alt={friend.name} />
                <span className="online-dot"></span>
              </span>
              <span>{friend.name}</span>
            </button>
          ))
        ) : (
          <p className="empty-message">Không tìm thấy bạn bè!</p>
        )}
      </div>
    </section>
  );
}

export default FriendList;