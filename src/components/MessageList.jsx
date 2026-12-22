import { useState } from "react";

function MessageList({ friends, conversations, selectedChat, onSelect }) {
  const [showMessages, setShowMessages] = useState(false);

  return (
    <section className="sidebar-card messages-card">
      <button
        type="button"
        className="sidebar-heading message-dropdown"
        onClick={() => setShowMessages(prev => !prev)}
        aria-expanded={showMessages}
      >
        <h3>✉ Tin nhắn</h3>
        <span className="message-heading-right">
          {friends.length} cuộc trò chuyện
          <span className="dropdown-arrow">{showMessages ? "⌃" : "⌄"}</span>
        </span>
      </button>

      {showMessages && (
        <div className="message-list">
          {friends.map(friend => {
            const chat = conversations[friend.id] || [];
            const lastMessage = chat[chat.length - 1];

            return (
              <button
                type="button"
                className={`message-item ${selectedChat === friend.id ? "message-selected" : ""}`}
                key={friend.id}
                onClick={() => onSelect(friend.id)}
              >
                <span className="sidebar-avatar message-avatar">
                  <img src={friend.avatar} alt={friend.name} />
                  <span className="online-dot"></span>
                </span>
                <span className="message-info">
                  <span className="message-top">
                    <strong>{friend.name}</strong>
                    <small>{lastMessage?.time || ""}</small>
                  </span>
                  <span className="message-bottom">
                    <span>
                      {lastMessage?.sender === "me" ? "Bạn: " : ""}
                      {lastMessage?.text || "Bắt đầu trò chuyện"}
                    </span>
                  </span>
                </span>
                <span className="chat-open-icon">›</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MessageList;