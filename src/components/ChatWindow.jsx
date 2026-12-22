import { useState } from "react";

function ChatWindow({ friend, messages, onSend, onClose }) {
  const [chatInput, setChatInput] = useState("");

  const handleSubmit = event => {
    event.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    onSend(text);
    setChatInput("");
  };

  return (
    <section className="chat-window" aria-label={`Trò chuyện với ${friend.name}`}>
      <div className="chat-header">
        <div className="chat-user">
          <span className="sidebar-avatar">
            <img src={friend.avatar} alt={friend.name} />
            <span className="online-dot"></span>
          </span>
          <div>
            <strong>{friend.name}</strong>
            <small>Đang hoạt động</small>
          </div>
        </div>
        <button type="button" className="close-chat" onClick={onClose} aria-label="Đóng cửa sổ chat">
          ✕
        </button>
      </div>

      <div className="chat-body">
        <div className="chat-date">Bắt đầu cuộc trò chuyện</div>
        {messages.map(message => (
          <div
            key={message.id}
            className={`chat-message ${message.sender === "me" ? "my-message" : "friend-message"}`}
          >
            {message.sender === "friend" && <img src={friend.avatar} alt="" />}
            <div className="chat-bubble">
              <p>{message.text}</p>
              <small>{message.time}</small>
            </div>
          </div>
        ))}
      </div>

      <form className="chat-input-area" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nhập tin nhắn..."
          value={chatInput}
          onChange={event => setChatInput(event.target.value)}
          aria-label="Nội dung tin nhắn"
        />
        <button type="submit" disabled={!chatInput.trim()} aria-label="Gửi tin nhắn">
          ➤
        </button>
      </form>
    </section>
  );
}

export default ChatWindow;