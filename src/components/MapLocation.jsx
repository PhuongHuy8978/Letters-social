
import { useState, useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

function MapLocation({ initialLocation = null, onSelect }) {
  const initialLocationRef = useRef(initialLocation);
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const requestRef = useRef(null);

  const [searchText, setSearchText] = useState("");
  const [location, setLocation] = useState(initialLocation);
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [mapError, setMapError] = useState(
    !TOKEN || !TOKEN.startsWith("pk.") ? "Bạn chưa nhập Mapbox Public Token!" : ""
  );
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [mapType, setMapType] = useState("standard");
  const [is3D, setIs3D] = useState(false);
  const [night, setNight] = useState(false);

  // Khởi tạo Mapbox
  useEffect(() => {
    if (!TOKEN || !TOKEN.startsWith("pk.")) {
      return;
    }

    let map;
    let disposed = false;

    try {
      map = new mapboxgl.Map({
        accessToken: TOKEN,
        container: mapRef.current,
        style: "mapbox://styles/mapbox/standard",
        center: initialLocationRef.current
          ? [initialLocationRef.current.lng, initialLocationRef.current.lat]
          : [106.7009, 10.7769],
        zoom: 13,
        pitch: 0,
        bearing: 0
      });

      mapInstance.current = map;

      // Nút phóng to, thu nhỏ
      map.addControl(
        new mapboxgl.NavigationControl(),
        "top-right"
      );

      // Nút toàn màn hình
      map.addControl(
        new mapboxgl.FullscreenControl(),
        "top-right"
      );

      map.on("style.load", () => {
        setReady(true);
        setMapError("");
      });

      map.on("idle", () => setMapError(""));

      map.on("error", event => {
        console.error(event.error);
        setMapError(
          "Có dữ liệu bản đồ chưa tải được. Kiểm tra token và Internet."
        );
      });

      // Chọn vị trí trên bản đồ
      map.on("click", event => {
        const { lng, lat } = event.lngLat;

        setLocation({
          lat,
          lng: ((lng + 180) % 360 + 360) % 360 - 180,
          name: "Vị trí đã chọn"
        });
      });

    } catch (error) {
      console.error(error);
      queueMicrotask(() => {
        if (!disposed) setMapError("Không thể khởi tạo Mapbox!");
      });
    }

    // Dọn dẹp khi component bị hủy
    return () => {
      disposed = true;
      requestRef.current?.abort();
      markerRef.current?.remove();
      map?.remove();

      mapInstance.current = null;
      markerRef.current = null;
      requestRef.current = null;
    };
  }, []);

  // Cập nhật điểm đánh dấu
  useEffect(() => {
    if (!location || !mapInstance.current) return;

    const { lat, lng } = location;

    if (markerRef.current) {
      markerRef.current.setLngLat([lng, lat]);
    } else {
      markerRef.current = new mapboxgl.Marker({
        color: "#e53935"
      })
        .setLngLat([lng, lat])
        .addTo(mapInstance.current);
    }
  }, [location]);

  // Đổi kiểu bản đồ
  const changeMapType = event => {
    const type = event.target.value;

    if (!mapInstance.current) return;

    setMapType(type);
    setReady(false);
    setNight(false);

    mapInstance.current.setStyle(
      `mapbox://styles/mapbox/${type}`,
      { diff: false }
    );
  };

  // Chuyển chế độ ngày / đêm
  const toggleNight = () => {
    if (!mapInstance.current || !ready) return;

    const nextNight = !night;

    mapInstance.current.setConfigProperty(
      "basemap",
      "lightPreset",
      nextNight ? "night" : "day"
    );

    setNight(nextNight);
  };

  // Chuyển góc nhìn 2D / 3D
  const toggle3D = () => {
    if (!mapInstance.current) return;

    const next3D = !is3D;

    setIs3D(next3D);

    mapInstance.current.easeTo({
      pitch: next3D ? 60 : 0,
      bearing: next3D ? -25 : 0,
      zoom: next3D
        ? Math.max(16, mapInstance.current.getZoom())
        : mapInstance.current.getZoom(),
      duration: 1000
    });
  };

  // Tìm kiếm địa điểm
  const handleSearch = async event => {
    event.preventDefault();

    if (!searchText.trim()) {
      setMessage("Vui lòng nhập tên địa điểm!");
      return;
    }

    if (requestRef.current) return;

    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = setTimeout(() => controller.abort("timeout"), 15000);

    setLoading(true);
    setMessage("");
    setResults([]);

    try {
      const response = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(
          searchText.trim()
        )}&limit=5`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error("Lỗi kết nối API");
      }

      const data = await response.json();

      setResults(data.features || []);

      if (!data.features?.length) {
        setMessage("Không tìm thấy địa điểm!");
      }
    } catch {
      if (controller.signal.reason === "timeout") {
        setMessage("Tìm kiếm quá lâu. Vui lòng thử lại!");
      } else if (!controller.signal.aborted) {
        setMessage("Không thể tìm kiếm địa điểm!");
      }
    } finally {
      clearTimeout(timeout);
      if (requestRef.current === controller) {
        setLoading(false);
        requestRef.current = null;
      }
    }
  };

  // Chọn địa điểm tìm được
  const selectLocation = item => {
    const [lng, lat] = item.geometry.coordinates;

    const name =
      item.properties.name ||
      item.properties.street ||
      item.properties.city ||
      "Địa điểm đã chọn";

    setLocation({ lat, lng, name });

    mapInstance.current?.flyTo({
      center: [lng, lat],
      zoom: 16,
      duration: 1500
    });

    setSearchText(name);
    setResults([]);
    setMessage("");
  };

  return (
    <div className="map-card">

      <style>{`
        .map-card {
          background: white;
          border: 1px solid #efdce5;
          border-radius: 15px;
          padding: 20px;
          margin: 20px 0;
          box-shadow: 0 3px 12px #00000008;
        }

        .map-card h3 {
          color: #b85c84;
          margin: 0 0 16px;
          font-size: 22px;
        }

        .map-search {
          display: flex;
          gap: 10px;
          margin-bottom: 15px;
        }

        .map-search input {
          flex: 1;
          min-width: 0;
          padding: 12px 15px;
          border: 1px solid #eed2df;
          border-radius: 10px;
          outline: none;
          font-size: 14px;
        }

        .map-search input:focus {
          border-color: #d77ba5;
        }

        .map-search button {
          background: #d77ba5;
          color: white;
          border: none;
          border-radius: 10px;
          padding: 12px 20px;
          cursor: pointer;
        }

        .map-search button:hover {
          background: #c2638e;
        }

        .map-card button:disabled,
        .map-card select:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .map-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin: 15px 0;
        }

        .map-toolbar select,
        .map-toolbar button {
          background: #fff5f9;
          color: #b85c84;
          border: 1px solid #eed2df;
          border-radius: 8px;
          padding: 10px 15px;
          font-size: 14px;
          cursor: pointer;
        }

        .map-toolbar button.active {
          background: #d77ba5;
          color: white;
        }

        .location-map {
          width: 100%;
          height: 500px;
          position: relative;
          border-radius: 12px;
          overflow: hidden;
          background: #f3f3f3;
        }

        .location-map canvas {
          max-width: none;
        }

        .map-results {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 15px;
        }

        .map-results button {
          background: #fff5f9;
          border: 1px solid #eedce5;
          padding: 12px;
          border-radius: 8px;
          color: #444;
          text-align: left;
          cursor: pointer;
        }

        .map-results button:hover {
          background: #fce3ee;
        }

        .location-info {
          background: #fff4f8;
          padding: 15px;
          border-radius: 10px;
          margin: 15px 0;
        }

        .location-info strong {
          color: #b85c84;
          font-size: 16px;
        }

        .location-info p {
          color: #555;
          margin: 8px 0;
          font-size: 14px;
        }

        .map-message {
          color: #777;
          font-size: 14px;
        }

        .map-credit {
          font-size: 12px;
          color: #777;
        }

        @media (max-width: 600px) {
          .location-map {
            height: 350px;
          }

          .map-card {
            padding: 12px;
          }
        }
      `}</style>

      <h3>📍 Chọn vị trí cho bài viết</h3>

      {/* Form tìm kiếm */}
      <form
        className="map-search"
        onSubmit={handleSearch}
      >
        <input
          type="text"
          placeholder="Tìm kiếm địa điểm..."
          aria-label="Tìm kiếm địa điểm"
          value={searchText}
          onChange={event =>
            setSearchText(event.target.value)
          }
        />

        <button
          type="submit"
          disabled={loading || !ready}
        >
          {loading ? "Đang tìm..." : "Tìm kiếm"}
        </button>
      </form>

      {message && (
        <p className="map-message">{message}</p>
      )}

      {/* Kết quả tìm kiếm */}
      {results.length > 0 && (
        <div className="map-results">
          {results.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => selectLocation(item)}
            >
              📍{" "}
              {[
                item.properties.name,
                item.properties.street,
                item.properties.city,
                item.properties.country
              ]
                .filter(Boolean)
                .join(", ")}
            </button>
          ))}
        </div>
      )}

      {/* Thanh điều khiển bản đồ */}
      <div className="map-toolbar">
        <select
          value={mapType}
          aria-label="Kiểu bản đồ"
          onChange={changeMapType}
          disabled={!ready}
        >
          <option value="standard">
            Bản đồ đường phố
          </option>

          <option value="standard-satellite">
            Bản đồ vệ tinh
          </option>
        </select>

        <button
          type="button"
          className={is3D ? "active" : ""}
          disabled={!ready}
          onClick={toggle3D}
        >
          {is3D ? "Chuyển sang 2D" : "Chế độ 3D"}
        </button>

        <button
          type="button"
          className={night ? "active" : ""}
          disabled={!ready}
          onClick={toggleNight}
        >
          {night ? "☀ Ban ngày" : "☾ Ban đêm"}
        </button>
      </div>

      {mapError && (
        <p className="map-message">{mapError}</p>
      )}

      {/* Hiển thị Mapbox */}
      <div
        ref={mapRef}
        className="location-map"
      />

      {/* Hiển thị vị trí đã chọn */}
      {location ? (
        <div className="location-info">
          <strong>📍 {location.name}</strong>

          <p>
            Vĩ độ: {location.lat.toFixed(6)}
          </p>

          <p>
            Kinh độ: {location.lng.toFixed(6)}
          </p>
        </div>
      ) : (
        <p className="map-message">
          Nhấn vào bản đồ để chọn vị trí.
        </p>
      )}

      <button type="button" disabled={!location || !ready}
        onClick={() => onSelect(location)}>
        Dùng vị trí này
      </button>

      <p className="map-credit">
        Tìm kiếm địa điểm:{" "}
        <a href="https://photon.komoot.io/">
          Photon
        </a>
        {" · "}
        <a href="https://www.openstreetmap.org/copyright">
          OpenStreetMap
        </a>
      </p>
    </div>
  );
}

export default MapLocation;
