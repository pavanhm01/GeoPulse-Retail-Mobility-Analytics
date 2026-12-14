
import { useEffect, useState } from "react";
import Papa from "papaparse";
import DeckGL from "@deck.gl/react";
import { ScatterplotLayer } from "@deck.gl/layers";
import Map from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

const MAP_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

const INITIAL_VIEW = {
  longitude: 76.89,
  latitude: 12.52,
  zoom: 12,
  pitch: 35,
  bearing: 0
};

function loadStores() {
  return new Promise((resolve, reject) => {
    Papa.parse("/data/stores_with_geometry.csv", {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: result => resolve(result.data),
      error: reject
    });
  });
}

function loadGpsSample() {
  return new Promise((resolve, reject) => {
    const points = [];
    let rowNumber = 0;

    Papa.parse("/data/gps_with_geometry.csv", {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      step: result => {
        rowNumber++;
        if (rowNumber % 70 === 0) {
          const point = result.data;
          if (Number.isFinite(point.latitude) &&
              Number.isFinite(point.longitude)) {
            points.push(point);
          }
        }
      },
      complete: () => resolve(points),
      error: reject
    });
  });
}

export default function GeospatialMap() {
  const [stores, setStores] = useState([]);
  const [gpsPoints, setGpsPoints] = useState([]);
  const [showStores, setShowStores] = useState(true);
  const [showGps, setShowGps] = useState(true);
  const [show250, setShow250] = useState(true);
  const [show500, setShow500] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([loadStores(), loadGpsSample()])
      .then(([storeData, gpsData]) => {
        setStores(storeData.filter(s =>
          Number.isFinite(s.latitude) && Number.isFinite(s.longitude)
        ));
        setGpsPoints(gpsData);
      })
      .catch(err => setError(err.message || "Unable to load map data"))
      .finally(() => setLoading(false));
  }, []);

  const layers = [
    ...(show500 ? [
      new ScatterplotLayer({
        id: "catchment-500",
        data: stores,
        getPosition: d => [d.longitude, d.latitude],
        getRadius: 500,
        radiusUnits: "meters",
        getFillColor: [59, 130, 246, 24],
        getLineColor: [59, 130, 246, 130],
        lineWidthMinPixels: 1,
        stroked: true,
        filled: true,
        pickable: true
      })
    ] : []),

    ...(show250 ? [
      new ScatterplotLayer({
        id: "catchment-250",
        data: stores,
        getPosition: d => [d.longitude, d.latitude],
        getRadius: 250,
        radiusUnits: "meters",
        getFillColor: [16, 185, 129, 35],
        getLineColor: [16, 185, 129, 190],
        lineWidthMinPixels: 1.5,
        stroked: true,
        filled: true,
        pickable: true
      })
    ] : []),

    ...(showGps ? [
      new ScatterplotLayer({
        id: "customer-gps",
        data: gpsPoints,
        getPosition: d => [d.longitude, d.latitude],
        getRadius: 12,
        radiusUnits: "meters",
        getFillColor: [250, 190, 70, 150],
        radiusMinPixels: 2,
        radiusMaxPixels: 6,
        pickable: true
      })
    ] : []),

    ...(showStores ? [
      new ScatterplotLayer({
        id: "retail-stores",
        data: stores,
        getPosition: d => [d.longitude, d.latitude],
        getRadius: 45,
        radiusUnits: "meters",
        getFillColor: [248, 113, 113, 255],
        getLineColor: [255, 255, 255, 255],
        lineWidthMinPixels: 2,
        stroked: true,
        pickable: true
      })
    ] : [])
  ];

  const controlStyle = {
    display: "flex",
    gap: "18px",
    flexWrap: "wrap",
    alignItems: "center",
    padding: "14px 18px",
    background: "#111e30",
    border: "1px solid #26354b",
    borderRadius: "10px",
    marginBottom: "14px",
    color: "#dbeafe"
  };

  if (loading) {
    return <div className="panel">Loading store and GPS map data...</div>;
  }

  if (error) {
    return <div className="panel">Map error: {error}</div>;
  }

  return (
    <div>
      <div className="section-title">
        <div>
          <h2>Geospatial Visualization</h2>
          <p>Explore retail locations, customer GPS activity and store catchment zones.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">RETAIL STORES</div>
          <div className="stat-value">{stores.length}</div>
          <div className="stat-note">Mapped store locations</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">GPS SAMPLE POINTS</div>
          <div className="stat-value">{gpsPoints.length.toLocaleString("en-IN")}</div>
          <div className="stat-note">Sampled from customer GPS records</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">CATCHMENT RADII</div>
          <div className="stat-value">250m / 500m</div>
          <div className="stat-note">Around each retail store</div>
        </div>
      </div>

      <div style={controlStyle}>
        <label><input type="checkbox" checked={showStores}
          onChange={e => setShowStores(e.target.checked)} /> Store locations</label>
        <label><input type="checkbox" checked={showGps}
          onChange={e => setShowGps(e.target.checked)} /> Customer GPS</label>
        <label><input type="checkbox" checked={show250}
          onChange={e => setShow250(e.target.checked)} /> 250m zones</label>
        <label><input type="checkbox" checked={show500}
          onChange={e => setShow500(e.target.checked)} /> 500m zones</label>
      </div>

      <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ height: "620px", width: "100%", position: "relative" }}>
          <DeckGL
            initialViewState={INITIAL_VIEW}
            controller={true}
            layers={layers}
            getTooltip={({ object, layer }) => {
              if (!object) return null;
              if (layer.id === "retail-stores") {
                return `${object.store_name}\n${object.store_category}\n${object.store_id}`;
              }
              if (layer.id === "customer-gps") {
                return `Customer: ${object.customer_id}\n${object.timestamp}`;
              }
              return `${object.store_name}\nCatchment: ${layer.id}`;
            }}
          >
            <Map mapStyle={MAP_STYLE} />
          </DeckGL>
        </div>
      </div>

      <p className="muted" style={{ marginTop: 12 }}>
        GPS points are sampled for rendering performance. Catchment circles
        represent 250m and 500m radii around stores, not individual customer visits.
      </p>
    </div>
  );
}
