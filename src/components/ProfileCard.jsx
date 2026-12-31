function ProfileCard({ profile, friendCount }) {
  return (
    <section className="profile-card">
      <div className="cover-photo">
        <span className="cover-decoration">♡</span>
      </div>
      <div className="profile-info">
        <div className="avatar-wrapper">
          <div className="profile-avatar">
            <img src={profile.avatar} alt={`Ảnh đại diện ${profile.name}`} />
          </div>
        </div>
        <div className="profile-details">
          <h2>{profile.name} <span>♡</span></h2>
          <p>🌷 Sinh viên - Ứng dụng Web</p>
          <span>{friendCount} bạn bè</span>
        </div>
      </div>
    </section>
  );
}

export default ProfileCard;
