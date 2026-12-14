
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
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load geospatial data.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMapData();

    return () => {
      active = false;
    };
  }, []);

  const layers = useMemo(() => {
    const result = [];

    // 500 metre catchment zones
    if (show500) {
      result.push(
        new ScatterplotLayer({
          id: "catchment-500",
          data: stores,
          getPosition: (d) => [d.longitude, d.latitude],
          getRadius: 500,
          radiusUnits: "meters",
          getFillColor: [59, 130, 246, 24],
          getLineColor: [59, 130, 246, 150],
          lineWidthMinPixels: 1,
          stroked: true,
          filled: true,
          pickable: true
        })
      );
    }

    // 250 metre catchment zones
    if (show250) {
      result.push(
        new ScatterplotLayer({
          id: "catchment-250",
          data: stores,
          getPosition: (d) => [d.longitude, d.latitude],
          getRadius: 250,
          radiusUnits: "meters",
          getFillColor: [16, 185, 129, 35],
          getLineColor: [16, 185, 129, 200],
          lineWidthMinPixels: 1.5,
          stroked: true,
          filled: true,
          pickable: true
        })
      );
    }

    // Customer GPS activity
    if (showGps) {
      result.push(
        new ScatterplotLayer({
          id: "customer-gps",
          data: gpsPoints,
          getPosition: (d) => [d.longitude, d.latitude],
          getRadius: 12,
          radiusUnits: "meters",
          radiusMinPixels: 2,
          radiusMaxPixels: 6,
          getFillColor: [250, 190, 70, 170],
          pickable: true
        })
      );
    }

    // Store locations
    if (showStores) {
      result.push(
        new ScatterplotLayer({
          id: "retail-stores",
          data: stores,
          getPosition: (d) => [d.longitude, d.latitude],
          getRadius: 45,
          radiusUnits: "meters",
          getFillColor: [248, 113, 113, 255],
          getLineColor: [255, 255, 255, 255],
          lineWidthMinPixels: 2,
          stroked: true,
          pickable: true
        })
      );
    }

    return result;
  }, [stores, gpsPoints, showStores, showGps, show250, show500]);

  const controlStyle = {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    alignItems: "center",
    padding: "16px",
    background: "#111e30",
    border: "1px solid #26354b",
    borderRadius: "10px",
    marginBottom: "14px",
    color: "#dbeafe"
  };

  if (loading) {
    return (
      <div className="panel">
        <h3>Loading Geospatial Visualization...</h3>
        <p className="muted">
          Loading store locations and sampled customer GPS data.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel">
        <h3>Map loading failed</h3>
        <p>{error}</p>
        <p className="muted">
          Check that the geospatial CSV files exist in public/data.
        </p>
      </div>
    );
  }

  return (
    <>
      <SectionTitle
        title="Geospatial Visualization"
        subtitle="Interactive mapping of retail locations, customer GPS activity and store catchment areas."
      />

      <div className="stats-grid">
        <StatCard
          icon={Store}
          label="RETAIL STORES"
          value={stores.length}
          note="Mapped retail locations"
        />

        <StatCard
          icon={Users}
          label="GPS SAMPLE POINTS"
          value={fmt(gpsPoints.length)}
          note="Sampled customer GPS records"
        />

        <StatCard
          icon={MapPinned}
          label="CATCHMENT ZONES"
          value="250m / 500m"
          note="Radius around each store"
        />
      </div>

      <div style={controlStyle}>
        <strong>MAP LAYERS</strong>

        <label>
          <input
            type="checkbox"
            checked={showStores}
            onChange={(e) => setShowStores(e.target.checked)}
          />
          {" "}Store locations
        </label>

        <label>
          <input
            type="checkbox"
            checked={showGps}
            onChange={(e) => setShowGps(e.target.checked)}
          />
          {" "}Customer GPS
        </label>

        <label>
          <input
            type="checkbox"
            checked={show250}
            onChange={(e) => setShow250(e.target.checked)}
          />
          {" "}250m catchment
        </label>

        <label>
          <input
            type="checkbox"
            checked={show500}
            onChange={(e) => setShow500(e.target.checked)}
          />
          {" "}500m catchment
        </label>
      </div>

      <div
        className="panel"
        style={{
          padding: 0,
          overflow: "hidden"
        }}
      >
        <div
          style={{
            height: "620px",
            width: "100%",
            position: "relative"
          }}
        >
          <DeckGL
            initialViewState={INITIAL_VIEW}
            controller={true}
            layers={layers}
            getTooltip={({ object, layer }) => {
              if (!object) return null;

              if (layer.id === "retail-stores") {
                return {
                  text:
                    `${object.store_name}\n` +
                    `${object.store_category}\n` +
                    `${object.store_id}`
                };
              }

              if (layer.id === "customer-gps") {
                return {
                  text:
                    `Customer: ${object.customer_id}\n` +
                    `Time: ${object.timestamp}`
                };
              }

              return {
                text:
                  `${object.store_name}\n` +
                  `Catchment: ${layer.id}`
              };
            }}
          >
            <MapView mapStyle={MAP_STYLE} />
          </DeckGL>
        </div>
      </div>

      <div className="panel" style={{ marginTop: "16px" }}>
        <h3>Map Legend</h3>

        <div style={{
          display: "flex",
          gap: "24px",
          flexWrap: "wrap",
          marginTop: "12px"
        }}>
          <span>🔴 Retail stores</span>
          <span>🟡 Customer GPS points</span>
          <span>🟢 250m catchment</span>
          <span>🔵 500m catchment</span>
        </div>
      </div>

      <p className="muted" style={{ marginTop: "12px" }}>
        GPS records are sampled for rendering performance. Catchment circles
        illustrate 250m and 500m radii around store coordinates. They are
        visual radius zones, not proof of customer visits or actual sales areas.
      </p>
    </>
  );
}

// --------------------------------------------------
// MAIN APPLICATION
// --------------------------------------------------

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState("Overview");
  const [riskFilter, setRiskFilter] = useState("All");
  const [search, setSearch] = useState("");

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
              onClick={loadData}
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
            <GeospatialMap />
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
