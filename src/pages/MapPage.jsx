import MapLocation from "../components/MapLocation";

export default function MapPage({ location, onChooseLocation }) {
  return (
    <section>
      <h2>Bản đồ cộng đồng</h2>
      <MapLocation initialLocation={location} onSelect={onChooseLocation} />
    </section>
  );
}
