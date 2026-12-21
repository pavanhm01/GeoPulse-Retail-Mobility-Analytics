import { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import DeckGL from "@deck.gl/react";
import { ScatterplotLayer } from "@deck.gl/layers";
import { WebMercatorViewport } from "@deck.gl/core";
import Map from "react-map-gl/maplibre";
import {
  MapPin,
  Users,
  Store,
  ShieldAlert,
  Activity,
  Layers3,
  RefreshCw,
  MapPinned,
  AlertCircle,
} from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";

/*
 * OpenFreeMap provides a full street basemap without an API key.
 * If this provider is unavailable on your network, use another MapLibre
 * style URL from a provider you trust.
 */
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const DEFAULT_VIEW = {
  longitude: 76.89,
  latitude: 12.52,
  zoom: 13,
  pitch: 0,
  bearing: 0,
};

const number = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const fmt = (value) => number(value).toLocaleString("en-IN");

const parseCsv = (file, sample = false) =>
  new Promise((resolve, reject) => {
    const rows = [];
    let rowNumber = 0;

    Papa.parse(`/data/${file}`, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      step: sample
        ? (result) => {
            rowNumber += 1;
            // Render a representative sample rather than all 336,000 points.
            if (rowNumber % 70 === 0) {
              const row = result.data;
              if (
                Number.isFinite(Number(row.latitude)) &&
                Number.isFinite(Number(row.longitude))
              ) {
                rows.push(row);
              }
            }
          }
        : undefined,
      complete: (result) => resolve(sample ? rows : result.data),
      error: reject,
    });
  });

function getFittedView(stores) {
  if (!stores.length) return DEFAULT_VIEW;

  const coordinates = stores
    .map((store) => [number(store.longitude), number(store.latitude)])
    .filter(([longitude, latitude]) => longitude && latitude);

  if (!coordinates.length) return DEFAULT_VIEW;

  const longitudes = coordinates.map(([longitude]) => longitude);
  const latitudes = coordinates.map(([, latitude]) => latitude);
  const bounds = [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ];

  try {
    const fitted = new WebMercatorViewport({ width: 1000, height: 650 }).fitBounds(
      bounds,
      { padding: 90, maxZoom: 15 }
    );

    return {
      longitude: fitted.longitude,
      latitude: fitted.latitude,
      zoom: Math.max(12, Math.min(fitted.zoom, 15)),
      pitch: 0,
      bearing: 0,
    };
  } catch {
    return DEFAULT_VIEW;
  }
}

const panelStyle = {
  background: "#111e30",
  border: "1px solid #26354b",
  borderRadius: 14,
  padding: 18,
  color: "#e2e8f0",
};

const checkboxStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  color: "#cbd5e1",
  fontSize: 13,
  cursor: "pointer",
};

export default function SpatialAnalytics() {
  const [stores, setStores] = useState([]);
  const [gps, setGps] = useState([]);
  const [catchments, setCatchments] = useState([]);
  const [risks, setRisks] = useState([]);
  const [riskSummary, setRiskSummary] = useState([]);
  const [selected, setSelected] = useState(null);

  const [showGps, setShowGps] = useState(true);
  const [showStores, setShowStores] = useState(true);
  const [show250, setShow250] = useState(true);
  const [show500, setShow500] = useState(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      parseCsv("stores_with_geometry.csv"),
      parseCsv("gps_with_geometry.csv", true),
      parseCsv("retail_catchment_summary.csv"),
      parseCsv("store_cannibalization_analysis.csv"),
      parseCsv("store_cannibalization_summary.csv"),
    ])
      .then(([storeRows, gpsRows, catchmentRows, riskRows, summaryRows]) => {
        if (!active) return;

        const validStores = storeRows.filter(
          (store) =>
            Number.isFinite(Number(store.latitude)) &&
            Number.isFinite(Number(store.longitude))
        );

        setStores(validStores);
        setGps(gpsRows);
        setCatchments(catchmentRows);
        setRisks(riskRows);
        setRiskSummary(summaryRows);
        setSelected((current) => {
          if (current) {
            return validStores.find((item) => item.store_id === current.store_id) ||
              validStores[0] ||
              null;
          }
          return validStores[0] || null;
        });
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load spatial datasets.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const initialViewState = useMemo(() => getFittedView(stores), [stores]);

  const selectedCatchments = useMemo(
    () => catchments.filter((row) => row.store_id === selected?.store_id),
    [catchments, selected]
  );

  const selectedRisk = useMemo(
    () =>
      risks
        .filter(
          (row) =>
            row.store_a === selected?.store_id ||
            row.store_b === selected?.store_id
        )
        .sort((a, b) => number(b.risk_score) - number(a.risk_score)),
    [risks, selected]
  );

  const highRisk = riskSummary.find((row) => row.risk_category === "High");
  const mediumRisk = riskSummary.find((row) => row.risk_category === "Medium");
  const lowRisk = riskSummary.find((row) => row.risk_category === "Low");

  const catchmentMatches = catchments.reduce(
    (total, row) => total + number(row.gps_match_count),
    0
  );

  const layers = useMemo(
    () => [
      ...(show500
        ? [
            new ScatterplotLayer({
              id: "catchment-500m",
              data: stores,
              getPosition: (row) => [number(row.longitude), number(row.latitude)],
              getRadius: 500,
              radiusUnits: "meters",
              getFillColor: [59, 130, 246, 18],
              getLineColor: [59, 130, 246, 145],
              lineWidthMinPixels: 1,
              stroked: true,
              filled: true,
              pickable: false,
            }),
          ]
        : []),
      ...(show250
        ? [
            new ScatterplotLayer({
              id: "catchment-250m",
              data: stores,
              getPosition: (row) => [number(row.longitude), number(row.latitude)],
              getRadius: 250,
              radiusUnits: "meters",
              getFillColor: [16, 185, 129, 28],
              getLineColor: [16, 185, 129, 210],
              lineWidthMinPixels: 1.5,
              stroked: true,
              filled: true,
              pickable: false,
            }),
          ]
        : []),
      ...(showGps
        ? [
            new ScatterplotLayer({
              id: "customer-gps",
              data: gps,
              getPosition: (row) => [number(row.longitude), number(row.latitude)],
              getRadius: 13,
              radiusUnits: "meters",
              radiusMinPixels: 2,
              radiusMaxPixels: 5,
              getFillColor: [245, 158, 11, 185],
              getLineColor: [255, 255, 255, 110],
              lineWidthMinPixels: 0.5,
              stroked: true,
              pickable: true,
            }),
          ]
        : []),
      ...(showStores
        ? [
            new ScatterplotLayer({
              id: "retail-stores",
              data: stores,
              getPosition: (row) => [number(row.longitude), number(row.latitude)],
              getRadius: 55,
              radiusUnits: "meters",
              radiusMinPixels: 7,
              getFillColor: (row) =>
                row.store_id === selected?.store_id
                  ? [37, 99, 235, 255]
                  : [239, 68, 68, 245],
              getLineColor: [255, 255, 255, 255],
              lineWidthMinPixels: 2,
              stroked: true,
              filled: true,
              pickable: true,
              onClick: (info) => {
                if (info.object) setSelected(info.object);
              },
            }),
          ]
        : []),
    ],
    [stores, gps, show500, show250, showGps, showStores, selected]
  );

  if (loading) {
    return (
      <div className="panel" style={{ padding: 28 }}>
        Loading store locations, GPS sample and spatial analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel" style={{ padding: 24, color: "#fda4af" }}>
        <AlertCircle size={20} />
        <h3>Unable to load geospatial data</h3>
        <p>{error}</p>
        <button onClick={() => setReloadKey((value) => value + 1)}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 14,
        }}
      >
        <div>
          <div
            style={{
              color: "#7dd3fc",
              fontSize: 11,
              letterSpacing: 2,
              textTransform: "uppercase",
              marginBottom: 7,
            }}
          >
            GeoPulse / Spatial intelligence
          </div>
          <h2 style={{ margin: 0, color: "#f8fafc" }}>
            Geospatial & Retail Catchment Intelligence
          </h2>
          <p style={{ color: "#94a3b8", margin: "8px 0 0", fontSize: 13 }}>
            Explore customer activity, retail locations, catchment zones and
            store-overlap risk on an interactive street map.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReloadKey((value) => value + 1)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            border: "1px solid #334155",
            background: "#14243a",
            color: "#e2e8f0",
            borderRadius: 9,
            padding: "10px 14px",
            cursor: "pointer",
          }}
        >
          <RefreshCw size={15} /> Refresh data
        </button>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: 12,
        }}
      >
        {[
          { label: "Retail stores", value: fmt(stores.length), note: "Mapped locations", icon: Store },
          { label: "GPS sample points", value: fmt(gps.length), note: "Sampled for map display", icon: Activity },
          { label: "Catchment matches", value: fmt(catchmentMatches), note: "From spatial analysis output", icon: MapPin },
          { label: "High-risk pairs", value: fmt(highRisk?.store_pairs), note: "Overlap screening", icon: ShieldAlert },
        ].map(({ label, value, note, icon: Icon }) => (
          <div key={label} style={panelStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                color: "#94a3b8",
                fontSize: 11,
                letterSpacing: 1,
              }}
            >
              <span>{label.toUpperCase()}</span>
              <Icon size={17} color="#7dd3fc" />
            </div>
            <div
              style={{
                fontSize: 27,
                fontWeight: 750,
                color: "#f8fafc",
                marginTop: 12,
              }}
            >
              {value}
            </div>
            <div style={{ color: "#8294ad", fontSize: 11, marginTop: 5 }}>
              {note}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          ...panelStyle,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <Layers3 size={17} color="#7dd3fc" />
          <strong style={{ fontSize: 13 }}>Map layers</strong>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px" }}>
          {[
            ["Stores", showStores, setShowStores],
            ["Customer GPS", showGps, setShowGps],
            ["250m catchments", show250, setShow250],
            ["500m catchments", show500, setShow500],
          ].map(([label, checked, setter]) => (
            <label key={label} style={checkboxStyle}>
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => setter(event.target.checked)}
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <div
        className="spatial-layout"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 2.1fr) minmax(270px, 0.9fr)",
          gap: 16,
          alignItems: "start",
        }}
      >
        <div
          style={{
            ...panelStyle,
            padding: 0,
            overflow: "hidden",
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "13px 16px",
              borderBottom: "1px solid #26354b",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <MapPinned size={17} color="#7dd3fc" />
              <strong style={{ fontSize: 13 }}>Live spatial view</strong>
            </div>
            <span style={{ color: "#94a3b8", fontSize: 11 }}>
              {stores.length} stores · {fmt(gps.length)} GPS points
            </span>
          </div>

          <div style={{ height: 610, width: "100%", position: "relative" }}>
            <DeckGL
              key={stores.length}
              initialViewState={initialViewState}
              controller
              layers={layers}
              getTooltip={({ object, layer }) => {
                if (!object) return null;
                if (layer.id === "retail-stores") {
                  return {
                    text: `${object.store_name || object.store_id}\n${object.store_category || ""}\n${object.store_id}`,
                  };
                }
                if (layer.id === "customer-gps") {
                  return {
                    text: `Customer: ${object.customer_id}\n${object.timestamp || ""}`,
                  };
                }
                return null;
              }}
            >
              <Map
                mapStyle={MAP_STYLE}
                attributionControl
                reuseMaps
              />
            </DeckGL>
            <div
              style={{
                position: "absolute",
                left: 14,
                bottom: 34,
                zIndex: 2,
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                padding: "9px 12px",
                borderRadius: 9,
                background: "rgba(10, 20, 34, 0.92)",
                border: "1px solid #334155",
                color: "#e2e8f0",
                fontSize: 11,
                pointerEvents: "none",
              }}
            >
              <span>🔴 Store</span>
              <span>🟡 Customer GPS</span>
              <span>🟢 250m zone</span>
              <span>🔵 500m zone</span>
            </div>
          </div>
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={panelStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 15 }}>Selected store</h3>
            {selected ? (
              <>
                <div style={{ color: "#7dd3fc", fontSize: 19, fontWeight: 700 }}>
                  {selected.store_name || selected.store_id}
                </div>
                <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 5 }}>
                  {selected.store_id} · {selected.store_category}
                </div>
                <div style={{ borderTop: "1px solid #26354b", margin: "14px 0" }} />
                {selectedCatchments.length ? (
                  selectedCatchments.map((row, index) => (
                    <div
                      key={`${row.catchment_zone}-${index}`}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        padding: "9px 0",
                        borderBottom: "1px solid #26354b",
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: "#a8b6c9" }}>
                        {row.catchment_zone} ({fmt(row.catchment_radius_m)}m)
                      </span>
                      <strong>{fmt(row.gps_match_count)}</strong>
                    </div>
                  ))
                ) : (
                  <p style={{ color: "#94a3b8", fontSize: 12 }}>
                    No catchment summary is available for this store.
                  </p>
                )}
                <div style={{ marginTop: 13, fontSize: 12, color: "#a8b6c9" }}>
                  Unique customers:{" "}
                  <strong style={{ color: "#f8fafc" }}>
                    {fmt(
                      Math.max(
                        0,
                        ...selectedCatchments.map((row) =>
                          number(row.unique_customers)
                        )
                      )
                    )}
                  </strong>
                </div>
              </>
            ) : (
              <p style={{ color: "#94a3b8" }}>Select a store marker on the map.</p>
            )}
          </div>

          <div style={panelStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 15 }}>
              Cannibalization risk
            </h3>
            {[
              ["High", highRisk, "#fb7185"],
              ["Medium", mediumRisk, "#fbbf24"],
              ["Low", lowRisk, "#34d399"],
            ].map(([label, row, color]) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "9px 0",
                  borderBottom: "1px solid #26354b",
                  fontSize: 13,
                }}
              >
                <span style={{ color }}>{label} risk</span>
                <strong>{fmt(row?.store_pairs)} pairs</strong>
              </div>
            ))}
          </div>

          <div style={panelStyle}>
            <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>
              Selected store risk pairs
            </h3>
            {selectedRisk.length ? (
              selectedRisk.slice(0, 6).map((row) => (
                <div
                  key={`${row.store_a}-${row.store_b}`}
                  style={{
                    padding: "9px 0",
                    borderBottom: "1px solid #26354b",
                    fontSize: 12,
                  }}
                >
                  <strong>
                    {row.store_a} ↔ {row.store_b}
                  </strong>
                  <div style={{ color: "#94a3b8", marginTop: 5 }}>
                    {fmt(row.common_customers)} shared customers ·{" "}
                    {number(row.risk_score).toFixed(2)}% ·{" "}
                    <span
                      style={{
                        color:
                          row.risk_category === "High"
                            ? "#fb7185"
                            : row.risk_category === "Medium"
                              ? "#fbbf24"
                              : "#34d399",
                      }}
                    >
                      {row.risk_category}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ color: "#94a3b8", fontSize: 12 }}>
                No risk pairs are listed for this store.
              </p>
            )}
          </div>
        </aside>
      </div>

      <div style={panelStyle}>
        <h3 style={{ margin: "0 0 14px", fontSize: 15 }}>
          Store catchment summary
        </h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 650 }}>
            <thead>
              <tr style={{ color: "#94a3b8", textAlign: "left", fontSize: 11 }}>
                {["Store", "Category", "Zone", "Radius", "GPS matches", "Unique customers", "Average distance"].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      padding: "12px 10px",
                      background: "#17283e",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {catchments.map((row, index) => (
                <tr
                  key={`${row.store_id}-${row.catchment_zone}-${index}`}
                  style={{ borderBottom: "1px solid #26354b", fontSize: 12 }}
                >
                  <td style={{ padding: 11 }}>{row.store_name || row.store_id}</td>
                  <td style={{ padding: 11 }}>{row.store_category}</td>
                  <td style={{ padding: 11 }}>{row.catchment_zone}</td>
                  <td style={{ padding: 11 }}>{fmt(row.catchment_radius_m)}m</td>
                  <td style={{ padding: 11 }}>{fmt(row.gps_match_count)}</td>
                  <td style={{ padding: 11 }}>{fmt(row.unique_customers)}</td>
                  <td style={{ padding: 11 }}>
                    {number(row.average_distance_m).toFixed(2)}m
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p style={{ color: "#8294ad", fontSize: 11, lineHeight: 1.6, margin: 0 }}>
        GPS points are sampled for map rendering to keep the dashboard responsive.
        Catchment metrics are loaded from the spatial analysis output.
        Cannibalization is a customer-overlap screening measure, not proof of lost
        sales. The dataset is synthetic.
      </p>

      <style>{`
        @media (max-width: 900px) {
          .spatial-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
