import { useState } from "react";

function Footer() {
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!feedback.trim()) {
      setMessage("Vui lòng nhập nội dung góp ý.");
      return;
    }

    setFeedback("");
    setMessage("Cảm ơn bạn đã góp ý! (Minh họa tại trình duyệt)");
  }

  return (
    <footer className="footer">
      <form className="footer-feedback" onSubmit={handleSubmit}>
        <label htmlFor="footer-feedback">Góp ý:</label>
        <input
          id="footer-feedback"
          value={feedback}
          placeholder="Nhập góp ý của bạn..."
          onChange={(event) => {
            setFeedback(event.target.value);
            setMessage("");
          }}
        />
        <button type="submit">Gửi góp ý</button>
      </form>
      {message && <p role="status">{message}</p>}
      <p>© 2026 | Letters Social Mini</p>
    </footer>
  );
}
export default Footer;
