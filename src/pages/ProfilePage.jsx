import ProfileCard from "../components/ProfileCard";

export default function ProfilePage({
  activeProfile,
  profiles,
  friendCount,
  onSwitchProfile,
}) {
  return (
    <section>
      <h2>Hồ sơ cá nhân</h2>
      <div className="profile-switcher">
        <label htmlFor="active-profile">Chuyển hồ sơ</label>
        <select
          id="active-profile"
          value={activeProfile.id}
          onChange={onSwitchProfile}
        >
          {profiles.map((profile) => (
            <option key={profile.id} value={profile.id}>
              {profile.name}
            </option>
          ))}
        </select>
      </div>
      <ProfileCard profile={activeProfile} friendCount={friendCount} />
    </section>
  );
}
