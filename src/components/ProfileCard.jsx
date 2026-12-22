function ProfileCard({ avatar, friendCount }) {
  return (
    <section className="profile-card">
      <div className="cover-photo">
        <span className="cover-decoration">♡</span>
      </div>
      <div className="profile-info">
        <div className="avatar-wrapper">
          <div className="profile-avatar">
            <img src={avatar} alt="Ảnh đại diện Huy" />
          </div>
        </div>
        <div className="profile-details">
          <h2>Huy <span>♡</span></h2>
          <p>🌷 Sinh viên - Ứng dụng Web</p>
          <span>{friendCount} bạn bè</span>
        </div>
      </div>
    </section>
  );
}

export default ProfileCard;