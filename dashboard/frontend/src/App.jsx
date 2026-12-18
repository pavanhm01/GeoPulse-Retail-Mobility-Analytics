
import { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";

import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, PieChart, Pie, Cell, Legend
} from "recharts";

import {
  Activity, LayoutDashboard, Users, Store, MoveRight, ShieldAlert,
  Search, RefreshCw, Clock3, TrendingUp, MapPinned, Globe2
} from "lucide-react";

import DeckGL from "@deck.gl/react";
import { ScatterplotLayer } from "@deck.gl/layers";
import MapView from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

import "./App.css";
import SpatialAnalytics from "./SpatialAnalytics.jsx";

// --------------------------------------------------
// CONFIGURATION
// --------------------------------------------------

const FILES = {
  customers: "customer_movement_summary.csv",
  movements: "store_movement_summary.csv",
  overlap: "customer_store_overlap.csv",
  risks: "store_cannibalization_analysis.csv",
  riskSummary: "store_cannibalization_summary.csv"
};

const COLORS = {
  High: "#fb7185",
  Medium: "#fbbf24",
  Low: "#34d399"
};

const number = (v) => Number(v || 0);

const fmt = (v) =>
  new Intl.NumberFormat("en-IN").format(Math.round(number(v)));

const MAP_STYLE =
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

const INITIAL_VIEW = {
  longitude: 76.89,
  latitude: 12.52,
  zoom: 12,
  pitch: 35,
  bearing: 0
};

// --------------------------------------------------
// CSV LOADER
// --------------------------------------------------

function loadCsv(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(`/data/${file}`, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (result) => resolve(result.data),
      error: reject
    });
  });
}

// --------------------------------------------------
// GEOSPATIAL DATA LOADER
// --------------------------------------------------

function loadStoreData() {
  return new Promise((resolve, reject) => {
    Papa.parse("/data/stores_with_geometry.csv", {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (result) => {
        const stores = result.data.filter(
          (s) =>
            Number.isFinite(s.latitude) &&
            Number.isFinite(s.longitude)
        );
        resolve(stores);
      },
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

      step: (result) => {
        rowNumber++;

        // Sample approximately 1 out of every 70 GPS records
        if (rowNumber % 70 === 0) {
          const point = result.data;

          if (
            Number.isFinite(point.latitude) &&
            Number.isFinite(point.longitude)
          ) {
            points.push(point);
          }
        }
      },

      complete: () => resolve(points),
      error: reject
    });
  });
}

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={20} />
      </div>

      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="panel chart-panel">
      <div className="panel-heading">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

// --------------------------------------------------
// GEOSPATIAL MAP COMPONENT
// --------------------------------------------------


function GeospatialMap() {
  const [stores, setStores] = useState([]);
  const [gpsPoints, setGpsPoints] = useState([]);
  const [showStores, setShowStores] = useState(true);
  const [showGps, setShowGps] = useState(true);
  const [show250, setShow250] = useState(true);
  const [show500, setShow500] = useState(true);
  const [showHeat, setShowHeat] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMapData() {
      try {
        const [storeData, gpsData] = await Promise.all([
          loadStoreData(),
          loadGpsSample()
        ]);

        if (active) {
          setStores(storeData);
          setGpsPoints(gpsData);
          if (storeData.length) setSelectedStore(storeData[0]);
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load map data.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMapData();
    return () => { active = false; };
  }, []);

  const W = 1000;
  const H = 720;

  const bounds = useMemo(() => {
    const valid = stores.filter(s =>
      Number.isFinite(Number(s.latitude)) &&
      Number.isFinite(Number(s.longitude))
    );

    if (!valid.length) {
      return { minLat: 0, maxLat: 1, minLon: 0, maxLon: 1 };
    }

    const lats = valid.map(s => Number(s.latitude));
    const lons = valid.map(s => Number(s.longitude));
    const latPad = Math.max((Math.max(...lats) - Math.min(...lats)) * 0.15, 0.002);
    const lonPad = Math.max((Math.max(...lons) - Math.min(...lons)) * 0.15, 0.002);

    return {
      minLat: Math.min(...lats) - latPad,
      maxLat: Math.max(...lats) + latPad,
      minLon: Math.min(...lons) - lonPad,
      maxLon: Math.max(...lons) + lonPad
    };
  }, [stores]);

  const project = (lat, lon) => ({
    x: 35 + ((Number(lon) - bounds.minLon) /
      (bounds.maxLon - bounds.minLon || 1)) * (W - 70),
    y: H - 35 - ((Number(lat) - bounds.minLat) /
      (bounds.maxLat - bounds.minLat || 1)) * (H - 70)
  });

  const mapStores = useMemo(() => stores.map((store, index) => ({
    ...store,
    ...project(store.latitude, store.longitude),
    index
  })), [stores, bounds]);

  const mapGps = useMemo(() => gpsPoints
    .filter(p => Number.isFinite(Number(p.latitude)) &&
      Number.isFinite(Number(p.longitude)))
    .map((point, index) => ({
      ...point,
      ...project(point.latitude, point.longitude),
      index
    })), [gpsPoints, bounds]);

  const selected = selectedStore
    ? mapStores.find(s => s.store_id === selectedStore.store_id)
    : mapStores[0];

  const roadLines = useMemo(() => {
    const roads = [];

    // Simulated city street grid
    for (let i = 0; i < 15; i++) {
      const x = 25 + i * 68;
      roads.push({
        d: `M ${x} 0 Q ${x - 35} 350 ${x + 12} 720`,
        major: i % 4 === 0
      });
    }

    for (let i = 0; i < 13; i++) {
      const y = 25 + i * 58;
      roads.push({
        d: `M 0 ${y} Q 500 ${y - 30} 1000 ${y + 15}`,
        major: i % 4 === 0
      });
    }

    // Diagonal roads
    roads.push(
      { d: "M 0 570 Q 350 400 1000 120", major: true },
      { d: "M 100 0 Q 500 400 900 720", major: true },
      { d: "M 0 220 Q 480 290 1000 520", major: false }
    );

    return roads;
  }, []);

  const toggleStyle = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 12,
    color: "#334155",
    cursor: "pointer",
    whiteSpace: "nowrap"
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 13,
    padding: 15,
    boxShadow: "0 3px 12px rgba(15,23,42,0.04)"
  };

  if (loading) {
    return <div className="panel">
      <h3>Preparing simulated retail map...</h3>
      <p className="muted">Loading store and customer GPS records.</p>
    </div>;
  }

  if (error) {
    return <div className="panel">
      <h3>Map loading failed</h3>
      <p>{error}</p>
      <p className="muted">Check the geospatial CSV files in public/data.</p>
    </div>;
  }

  return (
    <div style={{ color: "#172033" }}>
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", flexWrap: "wrap", gap: 12,
        marginBottom: 16
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, color: "#172033" }}>
            Retail Geo Intelligence
          </h2>
          <p style={{ margin: "5px 0 0", color: "#64748b", fontSize: 12 }}>
            Simulated city map · Store distribution · Customer mobility
          </p>
        </div>
        <span style={{
          background: "#fff7ed", color: "#c2410c",
          border: "1px solid #fed7aa", borderRadius: 20,
          padding: "7px 12px", fontSize: 10, fontWeight: 700
        }}>
          SIMULATED MAP
        </span>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) 285px",
        gap: 14,
        alignItems: "stretch"
      }}>
        <div style={{ minWidth: 0 }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 9,
            marginBottom: 12
          }}>
            {[
              ["RETAIL STORES", stores.length, "Store locations"],
              ["GPS RECORDS", fmt(gpsPoints.length), "Sampled GPS points"],
              ["CATCHMENT", "250m / 500m", "Store radius zones"]
            ].map(([label, value, note]) => (
              <div key={label} style={cardStyle}>
                <div style={{
                  color: "#64748b", fontSize: 9,
                  fontWeight: 800, letterSpacing: 1
                }}>{label}</div>
                <div style={{
                  fontSize: 22, fontWeight: 800,
                  color: "#172554", margin: "7px 0 3px"
                }}>{value}</div>
                <div style={{ color: "#94a3b8", fontSize: 10 }}>{note}</div>
              </div>
            ))}
          </div>

          <div style={{
            ...cardStyle,
            display: "flex",
            flexWrap: "wrap",
            gap: 15,
            marginBottom: 10
          }}>
            <strong style={{ fontSize: 11, color: "#334155" }}>
              MAP LAYERS
            </strong>

            {[
              ["Stores", showStores, setShowStores, "#e34b59"],
              ["Customer GPS", showGps, setShowGps, "#e9a23b"],
              ["250m zone", show250, setShow250, "#10b981"],
              ["500m zone", show500, setShow500, "#3b82f6"],
              ["Activity heat", showHeat, setShowHeat, "#f97316"]
            ].map(([label, checked, setter, color]) => (
              <label key={label} style={toggleStyle}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={e => setter(e.target.checked)}
                  style={{ accentColor: color }}
                />
                <span style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: color, display: "inline-block"
                }} />
                {label}
              </label>
            ))}
          </div>

          <div style={{
            border: "1px solid #dbe3ed",
            borderRadius: 13,
            overflow: "hidden",
            background: "#f1f4f7",
            position: "relative"
          }}>
            <div style={{
              padding: "10px 14px",
              background: "#fff",
              borderBottom: "1px solid #e2e8f0",
              display: "flex", justifyContent: "space-between",
              alignItems: "center"
            }}>
              <strong style={{ fontSize: 12, color: "#334155" }}>
                <span style={{ color: "#0d9488" }}>●</span> Mandya Retail Zone
              </strong>
              <span style={{ fontSize: 10, color: "#94a3b8" }}>
                INTERACTIVE SIMULATION
              </span>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              style={{ display: "block", width: "100%", height: "auto" }}
              role="img"
              aria-label="Simulated city map with retail stores and customer GPS points"
            >
              <defs>
                <pattern id="cityBlocks" width="68" height="58"
                  patternUnits="userSpaceOnUse">
                  <rect x="5" y="5" width="56" height="46"
                    rx="4" fill="#e7e9e4" stroke="#d8ded8" strokeWidth="1" />
                  <rect x="12" y="12" width="17" height="12"
                    rx="2" fill="#f8faf7" />
                  <rect x="35" y="12" width="18" height="12"
                    rx="2" fill="#f8faf7" />
                  <rect x="12" y="30" width="40" height="12"
                    rx="2" fill="#f8faf7" />
                </pattern>
              </defs>

              <rect width={W} height={H} fill="#f1f3ed" />
              <rect width={W} height={H} fill="url(#cityBlocks)" />

              {/* Parks */}
              <path d="M 70 80 Q 160 25 250 90 L 225 190 Q 120 210 65 155 Z"
                fill="#cce7c9" stroke="#a6d3a2" strokeWidth="3" />
              <path d="M 720 500 Q 850 440 950 530 L 920 650 Q 800 690 730 620 Z"
                fill="#cce7c9" stroke="#a6d3a2" strokeWidth="3" />
              <path d="M 430 40 Q 500 15 570 60 L 545 115 L 450 110 Z"
                fill="#d5ebcf" />

              {/* Water feature */}
              <path d="M 0 440 Q 130 390 230 450 T 450 430
                Q 540 410 650 470 T 1000 430
                L 1000 465 Q 800 505 650 495
                T 420 460 Q 200 490 0 475 Z"
                fill="#c8e4f1" opacity="0.9" />

              {/* Small water branches */}
              <path d="M 250 0 Q 290 110 245 210 T 280 360"
                fill="none" stroke="#b7dce9" strokeWidth="13" />
              <path d="M 780 0 Q 740 150 800 260 T 760 420"
                fill="none" stroke="#b7dce9" strokeWidth="10" />

              {/* Streets */}
              {roadLines.map((road, i) => (
                <g key={i}>
                  <path d={road.d} fill="none"
                    stroke="#ffffff"
                    strokeWidth={road.major ? 19 : 11} />
                  <path d={road.d} fill="none"
                    stroke={road.major ? "#c4cbd3" : "#d5dbe0"}
                    strokeWidth={road.major ? 12 : 6} />
                  {road.major && (
                    <path d={road.d} fill="none"
                      stroke="#ffffff" strokeWidth="1.5"
                      strokeDasharray="9 12" />
                  )}
                </g>
              ))}

              {/* Road labels */}
              {[
                [110, 280, "MYSORE ROAD"],
                [480, 175, "CITY MAIN ROAD"],
                [790, 350, "MARKET STREET"],
                [300, 625, "RING ROAD"],
                [680, 90, "BUS STAND ROAD"]
              ].map(([x, y, label]) => (
                <text key={label} x={x} y={y}
                  fontSize="11" fontWeight="700"
                  fill="#64748b" opacity="0.85"
                  transform={`rotate(-5 ${x} ${y})`}>
                  {label}
                </text>
              ))}

              {/* Area labels */}
              {[
                [150, 120, "GREEN PARK"],
                [490, 330, "CENTRAL MARKET"],
                [820, 180, "RETAIL DISTRICT"],
                [180, 550, "RESIDENTIAL AREA"],
                [820, 590, "COMMERCIAL ZONE"]
              ].map(([x, y, label]) => (
                <g key={label}>
                  <rect x={x - 58} y={y - 15} width="116" height="25"
                    rx="12" fill="#ffffff" opacity="0.8" />
                  <text x={x} y={y + 2} textAnchor="middle"
                    fontSize="10" fontWeight="700" fill="#64748b">
                    {label}
                  </text>
                </g>
              ))}

              {/* Catchment circles */}
              {mapStores.map(store => (
                <g key={`zones-${store.store_id}`}>
                  {show500 && (
                    <circle cx={store.x} cy={store.y}
                      r={Math.max(18, Math.min(42,
                        500 / Math.max(
                          (bounds.maxLat - bounds.minLat) * 111320 / H, 1
                        ) * (H / (bounds.maxLat - bounds.minLat) / 111320)
                      ))}
                      fill="#3b82f6" fillOpacity="0.08"
                      stroke="#3b82f6" strokeWidth="1.5"
                      strokeDasharray="5 4" />
                  )}
                  {show250 && (
                    <circle cx={store.x} cy={store.y}
                      r={Math.max(10, Math.min(23,
                        250 / Math.max(
                          (bounds.maxLat - bounds.minLat) * 111320 / H, 1
                        ) * (H / (bounds.maxLat - bounds.minLat) / 111320)
                      ))}
                      fill="#10b981" fillOpacity="0.12"
                      stroke="#10b981" strokeWidth="1.5" />
                  )}
                </g>
              ))}

              {/* Customer activity heat effect */}
              {showHeat && mapGps.filter((_, i) => i % 5 === 0).map(point => (
                <circle key={`heat-${point.index}`}
                  cx={point.x} cy={point.y} r="13"
                  fill="#f97316" opacity="0.12" />
              ))}

              {/* Customer GPS points */}
              {showGps && mapGps.map(point => (
                <circle key={`gps-${point.index}`}
                  cx={point.x} cy={point.y}
                  r="2.1" fill={showHeat ? "#f97316" : "#e9a23b"}
                  opacity="0.68">
                  <title>{`Customer: ${point.customer_id || "Unknown"}`}</title>
                </circle>
              ))}

              {/* Store markers */}
              {showStores && mapStores.map(store => (
                <g key={store.store_id}
                  onClick={() => setSelectedStore(store)}
                  style={{ cursor: "pointer" }}>
                  <circle cx={store.x} cy={store.y} r="17"
                    fill="#e34b59" opacity="0.14" />
                  <circle cx={store.x} cy={store.y} r="10"
                    fill={selected?.store_id === store.store_id ? "#2563eb" : "#e34b59"}
                    stroke="#ffffff" strokeWidth="3" />
                  <circle cx={store.x} cy={store.y} r="3"
                    fill="#ffffff" />
                  <title>{store.store_name}</title>
                </g>
              ))}
            </svg>

            <div style={{
              position: "absolute", bottom: 12, left: 12,
              background: "#ffffffed", padding: "8px 12px",
              borderRadius: 8, fontSize: 10, color: "#64748b",
              boxShadow: "0 2px 8px #0001"
            }}>
              <strong style={{ color: "#334155" }}>MAP NOTE</strong>
              <br />Illustrative street network · Not for navigation
            </div>
          </div>

          <div style={{
            ...cardStyle, marginTop: 10,
            display: "flex", flexWrap: "wrap", gap: 17,
            fontSize: 11, color: "#475569"
          }}>
            {[
              ["#e34b59", "Retail store"],
              ["#e9a23b", "Customer GPS"],
              ["#10b981", "250m catchment"],
              ["#3b82f6", "500m catchment"]
            ].map(([color, label]) => (
              <span key={label} style={{
                display: "flex", alignItems: "center", gap: 6
              }}>
                <span style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: color, display: "inline-block"
                }} />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* RIGHT ANALYTICS PANEL */}
        <aside style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={cardStyle}>
            <div style={{
              fontSize: 10, color: "#64748b",
              fontWeight: 800, letterSpacing: 1
            }}>SELECTED RETAIL LOCATION</div>

            {selected ? (
              <>
                <h3 style={{
                  color: "#172554", fontSize: 17,
                  margin: "12px 0 5px"
                }}>
                  {selected.store_name}
                </h3>
                <span style={{
                  display: "inline-block", background: "#eff6ff",
                  color: "#2563eb", padding: "5px 9px",
                  borderRadius: 15, fontSize: 10
                }}>
                  {selected.store_category || "Retail store"}
                </span>
                <div style={{
                  borderTop: "1px solid #e2e8f0",
                  marginTop: 14, paddingTop: 12
                }}>
                  <p style={{ fontSize: 11, color: "#64748b" }}>
                    Store ID
                    <strong style={{ float: "right", color: "#334155" }}>
                      {selected.store_id}
                    </strong>
                  </p>
                  <p style={{ fontSize: 11, color: "#64748b" }}>
                    Latitude
                    <strong style={{ float: "right", color: "#334155" }}>
                      {Number(selected.latitude).toFixed(5)}
                    </strong>
                  </p>
                  <p style={{ fontSize: 11, color: "#64748b" }}>
                    Longitude
                    <strong style={{ float: "right", color: "#334155" }}>
                      {Number(selected.longitude).toFixed(5)}
                    </strong>
                  </p>
                </div>
              </>
            ) : (
              <p style={{ color: "#64748b", fontSize: 12 }}>
                Select a store marker on the map.
              </p>
            )}
          </div>

          <div style={cardStyle}>
            <h3 style={{ fontSize: 13, color: "#172554", margin: "0 0 12px" }}>
              Map Analysis
            </h3>

            {[
              ["Store locations", stores.length],
              ["GPS sample points", fmt(gpsPoints.length)],
              ["Visible catchment layers", `${Number(show250) + Number(show500)} / 2`],
              ["GPS layer", showGps ? "Visible" : "Hidden"],
              ["Store layer", showStores ? "Visible" : "Hidden"]
            ].map(([label, value]) => (
              <div key={label} style={{
                display: "flex", justifyContent: "space-between",
                gap: 8, padding: "9px 0",
                borderBottom: "1px solid #f1f5f9",
                fontSize: 11
              }}>
                <span style={{ color: "#64748b" }}>{label}</span>
                <strong style={{ color: "#334155" }}>{value}</strong>
              </div>
            ))}
          </div>

          <div style={cardStyle}>
            <h3 style={{ fontSize: 13, color: "#172554", margin: "0 0 10px" }}>
              Retail Locations
            </h3>
            <div style={{
              maxHeight: 260, overflowY: "auto",
              display: "flex", flexDirection: "column", gap: 5
            }}>
              {mapStores.map(store => (
                <button key={store.store_id}
                  onClick={() => setSelectedStore(store)}
                  style={{
                    textAlign: "left", cursor: "pointer",
                    border: selected?.store_id === store.store_id
                      ? "1px solid #93c5fd" : "1px solid #e2e8f0",
                    background: selected?.store_id === store.store_id
                      ? "#eff6ff" : "#ffffff",
                    borderRadius: 8, padding: "9px 10px",
                    color: "#334155", fontSize: 11
                  }}>
                  <span style={{ color: "#e34b59", marginRight: 7 }}>●</span>
                  {store.store_name}
                  <span style={{
                    float: "right", color: "#94a3b8", fontSize: 9
                  }}>VIEW</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{
            ...cardStyle, background: "#eff6ff",
            borderColor: "#bfdbfe"
          }}>
            <strong style={{ fontSize: 11, color: "#1d4ed8" }}>
              PROJECT INSIGHT
            </strong>
            <p style={{
              color: "#475569", fontSize: 11,
              lineHeight: 1.6, marginBottom: 0
            }}>
              Store catchment circles represent illustrative radius zones.
              GPS points are sampled records, not live customer tracking.
            </p>
          </div>
        </aside>
      </div>

      <p style={{
        fontSize: 10, color: "#94a3b8",
        marginTop: 14, lineHeight: 1.6
      }}>
        GeoPulse simulated geospatial visualization. Store and GPS coordinates
        are loaded from project datasets. Background roads, parks, and area
        labels are illustrative and do not represent verified geography.
      </p>
    </div>
  );
}

// --------------------------------------------------
// MAIN APPLICATION
// --------------------------------------------------



export default function App() {
  const [data, setData] = useState(null);
  const [snowflakeData, setSnowflakeData] = useState({
    customers: [],
    storeCategories: []
  });
  const [snowflakeStatus, setSnowflakeStatus] = useState("Connecting");
  const [snowflakeError, setSnowflakeError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState("Overview");
  const [riskFilter, setRiskFilter] = useState("All");
  const [search, setSearch] = useState("");

  async function loadSnowflakeData() {
    setSnowflakeStatus("Connecting");
    setSnowflakeError("");

    try {
      const [customersResponse, categoriesResponse] = await Promise.all([
        fetch("http://127.0.0.1:8000/api/customers"),
        fetch("http://127.0.0.1:8000/api/store-categories")
      ]);

      if (!customersResponse.ok || !categoriesResponse.ok) {
        throw new Error("The FastAPI server returned an unsuccessful response.");
      }

      const [customers, storeCategories] = await Promise.all([
        customersResponse.json(),
        categoriesResponse.json()
      ]);

      setSnowflakeData({ customers, storeCategories });
      setSnowflakeStatus("Connected");
    } catch (apiError) {
      setSnowflakeStatus("Unavailable");
      setSnowflakeError(
        apiError.message || "Could not load Snowflake data from the API."
      );
    }
  }

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [
        customers,
        movements,
        overlap,
        risks,
        riskSummary
      ] = await Promise.all(
        Object.values(FILES).map(loadCsv)
      );

      setData({
        customers,
        movements,
        overlap,
        risks,
        riskSummary
      });
    } catch (e) {
      setError(`Could not load dashboard data: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    loadSnowflakeData();
  }, []);

  // ------------------------------------------------
  // ANALYTICS
  // ------------------------------------------------

  const metrics = useMemo(() => {
    if (!data) return {};

    const stores = new Set([
      ...data.movements.map((x) => x.from_store),
      ...data.movements.map((x) => x.to_store)
    ]);

    return {
      customers: data.customers.length,
      stores: stores.size,

      transitions: data.movements.reduce(
        (s, x) => s + number(x.movement_records),
        0
      ),

      pairs: data.risks.length,

      averageStores:
        data.customers.reduce(
          (s, x) => s + number(x.unique_stores),
          0
        ) / Math.max(data.customers.length, 1),

      averageDwell:
        data.customers.reduce(
          (s, x) => s + number(x.total_dwell_minutes),
          0
        ) / Math.max(data.customers.length, 1)
    };
  }, [data]);

  const riskCounts = useMemo(() => {
    if (!data) return [];

    return ["High", "Medium", "Low"].map((category) => ({
      name: category,
      value: data.risks.filter(
        (x) => x.risk_category === category
      ).length
    }));
  }, [data]);

  const filteredRisks = useMemo(() => {
    if (!data) return [];

    return data.risks
      .filter((row) => {
        const matchesRisk =
          riskFilter === "All" ||
          row.risk_category === riskFilter;

        const query = search.toLowerCase();

        const matchesSearch =
          !query ||
          `${row.store_a} ${row.store_b} ${row.risk_category}`
            .toLowerCase()
            .includes(query);

        return matchesRisk && matchesSearch;
      })
      .sort(
        (a, b) => number(b.risk_score) - number(a.risk_score)
      );
  }, [data, riskFilter, search]);

  const topMovements = useMemo(
    () =>
      data
        ? [...data.movements]
            .sort(
              (a, b) =>
                number(b.movement_records) -
                number(a.movement_records)
            )
            .slice(0, 8)
        : [],
    [data]
  );

  const topOverlap = useMemo(
    () =>
      data
        ? [...data.overlap]
            .sort(
              (a, b) =>
                number(b.common_customers) -
                number(a.common_customers)
            )
            .slice(0, 8)
        : [],
    [data]
  );

  // ------------------------------------------------
  // LOADING AND ERROR SCREENS
  // ------------------------------------------------

  if (loading) {
    return (
      <div className="loading-screen">
        <Activity size={34} className="pulse" />
        <h2>Loading GeoPulse</h2>
        <p>Preparing your retail mobility analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading-screen">
        <ShieldAlert size={34} />
        <h2>Dashboard loading failed</h2>
        <p>{error}</p>
        <button className="primary-button" onClick={loadData}>
          Try again
        </button>
      </div>
    );
  }

  // ------------------------------------------------
  // NAVIGATION
  // ------------------------------------------------

  const pages = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Customer Mobility", icon: Users },
    { name: "Store Intelligence", icon: Store },
    { name: "Cannibalization", icon: ShieldAlert },
    { name: "Insights", icon: TrendingUp },
    { name: "Geospatial Map", icon: Globe2 }
  ];

  // ------------------------------------------------
  // DASHBOARD UI
  // ------------------------------------------------

  return (
    <div className="app-shell">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <MapPinned size={23} />
          </div>

          <div>
            <strong>GeoPulse</strong>
            <small>RETAIL INTELLIGENCE</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {pages.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => setPage(name)}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>Analytics system online</span>
          <small>WEEK 3 · DAY 4</small>
        </div>

      </aside>

      <main className="main-area">

        <header className="topbar">

          <div>
            <div className="breadcrumb">
              GeoPulse / Analytics
            </div>
            <h1>{page}</h1>
          </div>

          <div className="top-actions">
            <span className="live-label">
              <span className="status-dot" />
              DATA LOADED
            </span>

            <button
              className="icon-button"
              onClick={() => {
                loadData();
                loadSnowflakeData();
              }}
              title="Refresh data"
            >
              <RefreshCw size={18} />
            </button>
          </div>

        </header>

        <div className="content">

          {/* OVERVIEW */}

          {page === "Overview" && (
            <>
              <SectionTitle
                title="Retail Mobility Overview"
                subtitle="A consolidated view of customer movement and store overlap."
              />

              <div className="stats-grid">
                <StatCard
                  icon={Users}
                  label="CUSTOMER PROFILES"
                  value={fmt(metrics.customers)}
                  note="Customers in analysis"
                />

                <StatCard
                  icon={Store}
                  label="STORES ANALYZED"
                  value={fmt(metrics.stores)}
                  note="Unique stores identified"
                />

                <StatCard
                  icon={MoveRight}
                  label="MOVEMENT TRANSITIONS"
                  value={fmt(metrics.transitions)}
                  note="Recorded store-to-store transitions"
                />

                <StatCard
                  icon={ShieldAlert}
                  label="STORE PAIRS SCREENED"
                  value={fmt(metrics.pairs)}
                  note="Pairs assessed for overlap risk"
                />
              </div>

              <div className="chart-grid">

                <ChartCard
                  title="Store Movement Activity"
                  subtitle="Top directed store-to-store transitions"
                >
                  <ResponsiveContainer width="100%" height={290}>
                    <BarChart
                      data={topMovements}
                      layout="vertical"
                      margin={{ left: 15, right: 20 }}
                    >
                      <CartesianGrid
                        stroke="#26354b"
                        strokeDasharray="3 3"
                        horizontal={false}
                      />

                      <XAxis type="number" stroke="#8292a9" />

                      <YAxis
                        dataKey="from_store"
                        type="category"
                        stroke="#aab8ca"
                        width={85}
                        tick={{ fontSize: 11 }}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "#111e30",
                          border: "1px solid #34445b"
                        }}
                      />

                      <Bar
                        dataKey="movement_records"
                        name="Transitions"
                        fill="#48a9e8"
                        radius={[0, 5, 5, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard
                  title="Cannibalization Risk Distribution"
                  subtitle="Store-pair screening categories"
                >
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={riskCounts}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={5}
                      >
                        {riskCounts.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[entry.name]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          background: "#111e30",
                          border: "1px solid #34445b"
                        }}
                      />

                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="risk-legend">
                    {riskCounts.map((x) => (
                      <div key={x.name}>
                        <span
                          style={{ background: COLORS[x.name] }}
                        />
                        {x.name} risk <strong>{x.value}</strong>
                      </div>
                    ))}
                  </div>
                </ChartCard>

              </div>

              <ChartCard
                title="Highest Customer Overlap"
                subtitle="Store pairs with the most shared customer profiles"
              >
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={topOverlap}
                    margin={{ bottom: 35 }}
                  >
                    <CartesianGrid
                      stroke="#26354b"
                      strokeDasharray="3 3"
                    />

                    <XAxis
                      dataKey="store_a"
                      stroke="#8292a9"
                      angle={-20}
                      textAnchor="end"
                      interval={0}
                      tick={{ fontSize: 10 }}
                    />

                    <YAxis stroke="#8292a9" />

                    <Tooltip
                      contentStyle={{
                        background: "#111e30",
                        border: "1px solid #34445b"
                      }}
                    />

                    <Bar
                      dataKey="common_customers"
                      name="Shared customers"
                      fill="#8b83f6"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </>
          )}

          {/* CUSTOMER MOBILITY */}

          {page === "Customer Mobility" && (
            <>
              <SectionTitle
                title="Customer Mobility"
                subtitle="Customer-level store activity and movement patterns."
              />

              <div className="stats-grid two-stats">
                <StatCard
                  icon={Users}
                  label="CUSTOMERS"
                  value={fmt(metrics.customers)}
                  note="Customer profiles analyzed"
                />

                <StatCard
                  icon={Clock3}
                  label="AVERAGE DWELL TIME"
                  value={`${metrics.averageDwell.toFixed(1)} min`}
                  note="Average total dwell time per customer"
                />
              </div>

              <div className="panel">
                <h3>Customer Activity Summary</h3>

                <p className="muted">
                  Distribution of customers by number of unique stores visited in the dataset.
                </p>

                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    data={Object.entries(
                      data.customers.reduce((acc, x) => {
                        const key = `${number(x.unique_stores)} stores`;
                        acc[key] = (acc[key] || 0) + 1;
                        return acc;
                      }, {})
                    ).map(([name, count]) => ({ name, count }))}
                  >
                    <CartesianGrid
                      stroke="#26354b"
                      strokeDasharray="3 3"
                    />

                    <XAxis dataKey="name" stroke="#8292a9" />
                    <YAxis stroke="#8292a9" />

                    <Tooltip
                      contentStyle={{
                        background: "#111e30",
                        border: "1px solid #34445b"
                      }}
                    />

                    <Bar
                      dataKey="count"
                      name="Customers"
                      fill="#48a9e8"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="info-strip">
                <Users size={20} />
                Average unique stores per customer:
                <strong>{metrics.averageStores.toFixed(2)}</strong>
              </div>
            </>
          )}

          {/* STORE INTELLIGENCE */}

          {page === "Store Intelligence" && (
            <>
              <SectionTitle
                title="Store Intelligence"
                subtitle="Compare customer overlap and movement between retail locations."
              />

              <div className="panel">
                <div className="panel-heading">
                  <h3>Snowflake dbt Store Category Summary</h3>
                  <p>
                    Live data served by FastAPI from the STORE_CATEGORY_SUMMARY
                    dbt mart in Snowflake.
                  </p>
                </div>

                <div className="info-strip">
                  <Activity size={18} />
                  Snowflake API status:
                  <strong>{snowflakeStatus}</strong>
                  <span style={{ marginLeft: "auto" }}>
                    Customer records: <strong>{fmt(snowflakeData.customers.length)}</strong>
                  </span>
                </div>

                {snowflakeError && (
                  <p className="muted">
                    API unavailable: {snowflakeError}. Start the backend server
                    to load the Snowflake summary.
                  </p>
                )}

                {snowflakeData.storeCategories.length > 0 ? (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Store category</th>
                          <th>Total stores</th>
                        </tr>
                      </thead>
                      <tbody>
                        {snowflakeData.storeCategories.map((row) => (
                          <tr key={row.STORE_CATEGORY}>
                            <td>{row.STORE_CATEGORY}</td>
                            <td>{fmt(row.TOTAL_STORES)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  !snowflakeError && (
                    <p className="muted">Loading Snowflake store category data...</p>
                  )
                )}
              </div>

              <div className="panel">
                <h3>Top Store Overlap Pairs</h3>

                <p className="muted">
                  Ranked by the number of common customer profiles.
                </p>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Store A</th>
                        <th>Store B</th>
                        <th>Shared customers</th>
                        <th>Jaccard similarity</th>
                        <th>Overlap A</th>
                        <th>Overlap B</th>
                      </tr>
                    </thead>

                    <tbody>
                      {topOverlap.map((r, i) => (
                        <tr key={i}>
                          <td>{r.store_a}</td>
                          <td>{r.store_b}</td>
                          <td>{fmt(r.common_customers)}</td>
                          <td>{number(r.jaccard_similarity).toFixed(2)}%</td>
                          <td>{number(r.overlap_percentage_a).toFixed(2)}%</td>
                          <td>{number(r.overlap_percentage_b).toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel">
                <h3>Directed Store Movements</h3>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>From</th>
                        <th>To</th>
                        <th>Transitions</th>
                        <th>Unique customers</th>
                        <th>Average gap</th>
                      </tr>
                    </thead>

                    <tbody>
                      {topMovements.map((r, i) => (
                        <tr key={i}>
                          <td>{r.from_store}</td>
                          <td>{r.to_store}</td>
                          <td>{fmt(r.movement_records)}</td>
                          <td>{fmt(r.unique_customers)}</td>
                          <td>{number(r.average_gap_hours).toFixed(2)} hrs</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* CANNIBALIZATION */}

          {page === "Cannibalization" && (
            <>
              <SectionTitle
                title="Cannibalization Risk Screening"
                subtitle="Explore store pairs using customer overlap-based screening scores."
              />

              <div className="stats-grid">
                {riskCounts.map((r) => (
                  <StatCard
                    key={r.name}
                    icon={ShieldAlert}
                    label={`${r.name.toUpperCase()} RISK PAIRS`}
                    value={r.value}
                    note="Jaccard-based screening category"
                  />
                ))}
              </div>

              <div className="panel">
                <div className="filter-row">
                  <div>
                    <h3>Store Pair Risk Assessment</h3>
                    <p className="muted">
                      Search or filter the analyzed store pairs.
                    </p>
                  </div>

                  <div className="filters">
                    <div className="search-box">
                      <Search size={16} />

                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search store..."
                      />
                    </div>

                    <select
                      value={riskFilter}
                      onChange={(e) => setRiskFilter(e.target.value)}
                    >
                      <option>All</option>
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Store pair</th>
                        <th>Common customers</th>
                        <th>Jaccard score</th>
                        <th>Movement records</th>
                        <th>Risk</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRisks.map((r, i) => (
                        <tr key={`${r.store_a}-${r.store_b}`}>
                          <td>{r.risk_rank || i + 1}</td>
                          <td>{r.store_a} – {r.store_b}</td>
                          <td>{fmt(r.common_customers)}</td>
                          <td>{number(r.risk_score).toFixed(2)}%</td>
                          <td>{fmt(r.total_movement_records)}</td>
                          <td>
                            <span className={`risk-badge ${String(r.risk_category).toLowerCase()}`}>
                              {r.risk_category}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filteredRisks.length === 0 && (
                    <p className="empty">
                      No matching store pairs.
                    </p>
                  )}
                </div>

                <div className="table-footer">
                  Showing {filteredRisks.length} of {data.risks.length} store pairs
                </div>
              </div>
            </>
          )}

          {/* INSIGHTS */}

          {page === "Insights" && (
            <>
              <SectionTitle
                title="Analytical Insights"
                subtitle="Key observations generated from the current project datasets."
              />

              <div className="insight-grid">
                <div className="insight-card">
                  <div className="insight-icon purple">
                    <Users />
                  </div>
                  <h3>Customer mobility</h3>
                  <p>
                    The analysis contains <strong>{fmt(metrics.customers)}</strong> customer profiles across
                    <strong> {metrics.stores}</strong> stores.
                  </p>
                </div>

                <div className="insight-card">
                  <div className="insight-icon blue">
                    <MoveRight />
                  </div>
                  <h3>Movement patterns</h3>
                  <p>
                    <strong>{fmt(metrics.transitions)}</strong> movement transition records were identified across directed store combinations.
                  </p>
                </div>

                <div className="insight-card">
                  <div className="insight-icon red">
                    <ShieldAlert />
                  </div>
                  <h3>High overlap screening</h3>
                  <p>
                    <strong>{riskCounts.find((x) => x.name === "High")?.value || 0}</strong> store pairs fall into the project's high-risk screening category.
                  </p>
                </div>

                <div className="insight-card">
                  <div className="insight-icon green">
                    <Store />
                  </div>
                  <h3>Store comparison</h3>
                  <p>
                    <strong>{fmt(metrics.pairs)}</strong> store pairs were assessed using shared customers and Jaccard similarity.
                  </p>
                </div>
              </div>

              <div className="panel methodology">
                <h3>Methodology & Data Limitations</h3>

                <ul>
                  <li>Risk categories are project-defined screening thresholds based on Jaccard similarity.</li>
                  <li>Movement records represent proximity-based transitions, not confirmed customer journeys.</li>
                  <li>Customer overlap does not prove actual sales cannibalization.</li>
                  <li>Sales and revenue data are not included in the current analysis.</li>
                  <li>The current project dataset is synthetic.</li>
                </ul>
              </div>
            </>
          )}

          {/* GEOSPATIAL MAP */}

          {page === "Geospatial Map" && (
            <SpatialAnalytics />
          )}

          <footer>
            GeoPulse · Hyper-Local Retail Mobility Analytics
            <span>Infotact Solutions · Week 3</span>
          </footer>

        </div>
      </main>
    </div>
  );
}
