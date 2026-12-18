import { useEffect, useState } from "react";
import Papa from "papaparse";
import DeckGL from "@deck.gl/react";
import { ScatterplotLayer } from "@deck.gl/layers";
import Map from "react-map-gl/maplibre";
import {
  MapPin, Users, Store, ShieldAlert, Activity
} from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";

const MAP_STYLE =
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

const INITIAL_VIEW = {
  longitude: 76.89,
  latitude: 12.52,
  zoom: 12,
  pitch: 35,
  bearing: 0
};

const fmt = value =>
  Number(value || 0).toLocaleString("en-IN");

const parseCsv = (file, sample = false) =>
  new Promise((resolve, reject) => {
    const rows = [];
    let rowNumber = 0;

    Papa.parse(`/data/${file}`, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,

      step: sample ? result => {
        rowNumber++;
        if (rowNumber % 70 === 0) {
          const row = result.data;
          if (
            Number.isFinite(Number(row.latitude)) &&
            Number.isFinite(Number(row.longitude))
          ) rows.push(row);
        }
      } : undefined,

      complete: result => {
        if (sample) resolve(rows);
        else resolve(result.data);
      },

      error: reject
    });
  });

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

  useEffect(() => {
    let active = true;

    Promise.all([
      parseCsv("stores_with_geometry.csv"),
      parseCsv("gps_with_geometry.csv", true),
      parseCsv("retail_catchment_summary.csv"),
      parseCsv("store_cannibalization_analysis.csv"),
      parseCsv("store_cannibalization_summary.csv")
    ])
      .then(([storeRows, gpsRows, catchmentRows, riskRows, summaryRows]) => {
        if (!active) return;

        const validStores = storeRows.filter(
          s => Number.isFinite(Number(s.latitude)) &&
               Number.isFinite(Number(s.longitude))
        );

        setStores(validStores);
        setGps(gpsRows);
        setCatchments(catchmentRows);
        setRisks(riskRows);
        setRiskSummary(summaryRows);
        if (validStores.length) setSelected(validStores[0]);
      })
      .catch(err => {
        if (active) setError(err.message || "Unable to load spatial datasets.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const selectedCatchments = catchments.filter(
    row => row.store_id === selected?.store_id
  );

  const selectedRisk = risks.filter(
    row => row.store_a === selected?.store_id ||
           row.store_b === selected?.store_id
  ).sort((a, b) => Number(b.risk_score) - Number(a.risk_score));

  const highRisk = riskSummary.find(x => x.risk_category === "High");
  const mediumRisk = riskSummary.find(x => x.risk_category === "Medium");
  const lowRisk = riskSummary.find(x => x.risk_category === "Low");

  const layers = [
    ...(show500 ? [new ScatterplotLayer({
      id: "catchment-500m",
      data: stores,
      getPosition: d => [Number(d.longitude), Number(d.latitude)],
      getRadius: 500,
      radiusUnits: "meters",
      getFillColor: [59, 130, 246, 22],
      getLineColor: [59, 130, 246, 150],
      lineWidthMinPixels: 1,
      stroked: true,
      filled: true,
      pickable: true
    })] : []),

    ...(show250 ? [new ScatterplotLayer({
      id: "catchment-250m",
      data: stores,
      getPosition: d => [Number(d.longitude), Number(d.latitude)],
      getRadius: 250,
      radiusUnits: "meters",
      getFillColor: [16, 185, 129, 35],
      getLineColor: [16, 185, 129, 210],
      lineWidthMinPixels: 1.5,
      stroked: true,
      filled: true,
      pickable: true
    })] : []),

    ...(showGps ? [new ScatterplotLayer({
      id: "customer-gps",
      data: gps,
      getPosition: d => [Number(d.longitude), Number(d.latitude)],
      getRadius: 12,
      radiusUnits: "meters",
      radiusMinPixels: 2,
      radiusMaxPixels: 5,
      getFillColor: [250, 190, 70, 170],
      pickable: true
    })] : []),

    ...(showStores ? [new ScatterplotLayer({
      id: "retail-stores",
      data: stores,
      getPosition: d => [Number(d.longitude), Number(d.latitude)],
      getRadius: 45,
      radiusUnits: "meters",
      radiusMinPixels: 6,
      getFillColor: d =>
        d.store_id === selected?.store_id
          ? [37, 99, 235, 255]
          : [248, 113, 113, 255],
      getLineColor: [255, 255, 255, 255],
      lineWidthMinPixels: 2,
      stroked: true,
      pickable: true,
      onClick: info => {
        if (info.object) setSelected(info.object);
      }
    })] : [])
  ];

  const card = {
    background: "#111e30",
    border: "1px solid #26354b",
    borderRadius: 12,
    padding: 18,
    color: "#e2e8f0"
  };

  if (loading) {
    return <div className="panel">Loading geospatial analytics...</div>;
  }

  if (error) {
    return <div className="panel">Spatial data error: {error}</div>;
  }

  return (
    <div>
      <div className="section-title">
        <div>
          <h2>Geospatial & Retail Catchment Intelligence</h2>
          <p>
            Actual GPS activity, store catchments and cannibalization
            analysis from project datasets.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><span>RETAIL STORES</span><Store /></div>
          <div className="stat-value">{fmt(stores.length)}</div>
          <div className="stat-note">Mapped store locations</div>
        </div>

        <div className="stat-card">
          <div className="stat-top"><span>GPS SAMPLE POINTS</span><Activity /></div>
          <div className="stat-value">{fmt(gps.length)}</div>
          <div className="stat-note">Sampled GPS records</div>
        </div>

        <div className="stat-card">
          <div className="stat-top"><span>CATCHMENT MATCHES</span><MapPin /></div>
          <div className="stat-value">
            {fmt(catchments.reduce((s, x) => s + Number(x.gps_match_count || 0), 0))}
          </div>
          <div className="stat-note">Primary and secondary matches</div>
        </div>

        <div className="stat-card">
          <div className="stat-top"><span>HIGH RISK PAIRS</span><ShieldAlert /></div>
          <div className="stat-value">{fmt(highRisk?.store_pairs)}</div>
          <div className="stat-note">Cannibalization screening</div>
        </div>
      </div>

      <div style={{ ...card, marginBottom: 16 }}>
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 22,
          alignItems: "center"
        }}>
          <label><input type="checkbox" checked={showStores}
            onChange={e => setShowStores(e.target.checked)} /> Stores</label>
          <label><input type="checkbox" checked={showGps}
            onChange={e => setShowGps(e.target.checked)} /> Customer GPS</label>
          <label><input type="checkbox" checked={show250}
            onChange={e => setShow250(e.target.checked)} /> 250m catchments</label>
          <label><input type="checkbox" checked={show500}
            onChange={e => setShow500(e.target.checked)} /> 500m catchments</label>
        </div>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 2fr) minmax(280px, 1fr)",
        gap: 16
      }}>
        <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ height: 590 }}>
            <DeckGL
              initialViewState={INITIAL_VIEW}
              controller
              layers={layers}
              getTooltip={({ object, layer }) => {
                if (!object) return null;
                if (layer.id === "retail-stores") {
                  return `${object.store_name}\n${object.store_category}\n${object.store_id}`;
                }
                if (layer.id === "customer-gps") {
                  return `Customer: ${object.customer_id}\n${object.timestamp}`;
                }
                return `${object.store_name || "Store"}\n${layer.id}`;
              }}
            >
              <Map mapStyle={MAP_STYLE} />
            </DeckGL>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Selected Store</h3>

            {selected ? (
              <>
                <h2 style={{ color: "#60a5fa" }}>{selected.store_name}</h2>
                <p>{selected.store_id} · {selected.store_category}</p>

                <hr style={{ borderColor: "#26354b" }} />

                {selectedCatchments.map(row => (
                  <div key={row.catchment_zone} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "9px 0",
                    borderBottom: "1px solid #26354b"
                  }}>
                    <span>{row.catchment_zone} ({row.catchment_radius_m}m)</span>
                    <strong>{fmt(row.gps_match_count)} matches</strong>
                  </div>
                ))}

                <p>Unique customers in catchments: <strong>
                  {fmt(Math.max(0, ...selectedCatchments.map(x => Number(x.unique_customers || 0))))}
                </strong></p>

                <p>Average primary distance: <strong>
                  {Number(selectedCatchments.find(x => x.catchment_zone === "Primary")?.average_distance_m || 0).toFixed(2)}m
                </strong></p>
              </>
            ) : <p>Select a store on the map.</p>}
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Cannibalization Risk</h3>
            {[
              ["High", highRisk, "#fb7185"],
              ["Medium", mediumRisk, "#fbbf24"],
              ["Low", lowRisk, "#34d399"]
            ].map(([label, row, color]) => (
              <div key={label} style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "9px 0",
                borderBottom: "1px solid #26354b"
              }}>
                <span style={{ color }}>{label} risk</span>
                <strong>{fmt(row?.store_pairs)} pairs</strong>
              </div>
            ))}
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Selected Store Risk Pairs</h3>
            {selectedRisk.length ? selectedRisk.slice(0, 5).map(row => (
              <div key={`${row.store_a}-${row.store_b}`} style={{
                padding: "9px 0",
                borderBottom: "1px solid #26354b",
                fontSize: 12
              }}>
                <strong>{row.store_a} ↔ {row.store_b}</strong>
                <div style={{ marginTop: 4 }}>
                  {fmt(row.common_customers)} shared customers ·{" "}
                  {Number(row.risk_score).toFixed(2)}% ·{" "}
                  <span style={{
                    color: row.risk_category === "High" ? "#fb7185" :
                      row.risk_category === "Medium" ? "#fbbf24" : "#34d399"
                  }}>{row.risk_category}</span>
                </div>
              </div>
            )) : <p style={{ fontSize: 12 }}>No risk pairs for this store.</p>}
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <h3>Store Catchment Summary</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Store</th>
                <th>Category</th>
                <th>Zone</th>
                <th>Radius</th>
                <th>GPS matches</th>
                <th>Unique customers</th>
                <th>Avg. distance</th>
              </tr>
            </thead>
            <tbody>
              {catchments.map((row, index) => (
                <tr key={`${row.store_id}-${row.catchment_zone}-${index}`}>
                  <td>{row.store_name}</td>
                  <td>{row.store_category}</td>
                  <td>{row.catchment_zone}</td>
                  <td>{row.catchment_radius_m}m</td>
                  <td>{fmt(row.gps_match_count)}</td>
                  <td>{fmt(row.unique_customers)}</td>
                  <td>{Number(row.average_distance_m || 0).toFixed(2)}m</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="muted" style={{ marginTop: 12 }}>
        GPS points are sampled for map rendering. Catchment statistics are
        loaded from the spatial analysis output. Cannibalization is a
        customer-overlap screening measure, not proof of lost sales.
      </p>
    </div>
  );
}
