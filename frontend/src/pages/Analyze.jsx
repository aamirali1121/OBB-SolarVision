import { useCallback, useRef, useState } from "react";

const API_BASE = "/api";
const DEFAULT_PANEL_WATTAGE = 400;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function StatCard({ label, value, accent }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-semibold ${accent ?? "text-slate-100"}`}>
        {value}
      </p>
    </div>
  );
}

export default function Analyze() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [panelWattage, setPanelWattage] = useState(DEFAULT_PANEL_WATTAGE);
  const inputRef = useRef(null);

  const resetForNewFile = useCallback((f) => {
    if (!f) return;
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResult(null);
    setStatus("idle");
    setErrorMsg("");
    setShowOriginal(false);
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files?.[0];
      if (f && f.type.startsWith("image/")) resetForNewFile(f);
    },
    [resetForNewFile]
  );

  const onPick = useCallback(
    (e) => {
      const f = e.target.files?.[0];
      if (f) resetForNewFile(f);
    },
    [resetForNewFile]
  );

  const runAnalysis = useCallback(async () => {
    if (!file) return;
    setStatus("loading");
    setErrorMsg("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || `Request failed (${res.status})`);
      }
      const data = await res.json();
      setResult(data);
      setStatus("done");
    } catch (err) {
      setErrorMsg(err.message || "Something went wrong.");
      setStatus("error");
    }
  }, [file]);

  const downloadAnnotated = useCallback(() => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result.annotated_image;
    a.download = `segmented_${file?.name ?? "result"}.png`;
    a.click();
  }, [result, file]);

  const estimatedCapacityKw = result
    ? (result.num_panels * panelWattage) / 1000
    : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      {/* Upload column */}
      <section className="lg:col-span-2">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
          1. Upload Image
        </h2>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            isDragging
              ? "border-amber-400 bg-amber-400/5"
              : "border-white/15 bg-white/5 hover:border-white/30"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onPick}
          />
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Selected preview"
              className="max-h-40 rounded-lg object-contain shadow-lg"
            />
          ) : (
            <>
              <div className="mb-3 text-3xl">📷</div>
              <p className="text-sm font-medium text-slate-200">
                Drop an aerial image here, or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500">JPG, PNG or BMP</p>
            </>
          )}
        </div>

        {file && (
          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span className="truncate">{file.name}</span>
            <span>{formatBytes(file.size)}</span>
          </div>
        )}

        <button
          onClick={runAnalysis}
          disabled={!file || status === "loading"}
          className="mt-5 w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/20 transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
        >
          {status === "loading" ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900/30 border-t-slate-900" />
              Analyzing...
            </span>
          ) : (
            "Run Segmentation"
          )}
        </button>

        {status === "error" && (
          <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {errorMsg}
          </p>
        )}

        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
          <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Assumed Wattage per Panel (for capacity estimate)
          </label>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="number"
              min={50}
              max={1000}
              step={10}
              value={panelWattage}
              onChange={(e) =>
                setPanelWattage(Number(e.target.value) || DEFAULT_PANEL_WATTAGE)
              }
              className="w-24 rounded-lg border border-white/15 bg-black/30 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
            />
            <span className="text-sm text-slate-400">watts</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Panel area alone can't be converted to real m² without knowing the
            image's ground resolution, so capacity is estimated as{" "}
            <span className="text-slate-400">
              panel count × wattage per panel
            </span>
            . Adjust this if you know your actual panel's rated wattage.
          </p>
        </div>
      </section>

      {/* Results column */}
      <section className="lg:col-span-3">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            2. Results
          </h2>
          {result && (
            <div className="flex gap-2">
              <button
                onClick={() => setShowOriginal((v) => !v)}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
              >
                {showOriginal ? "Show Segmented" : "Show Original"}
              </button>
              <button
                onClick={downloadAnnotated}
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-white/20"
              >
                Download
              </button>
            </div>
          )}
        </div>

        <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/20">
          {!result && status !== "loading" && (
            <p className="px-6 text-center text-sm text-slate-500">
              Upload an image and run segmentation to see outlined solar
              panels here.
            </p>
          )}
          {status === "loading" && (
            <div className="flex flex-col items-center gap-3 text-slate-400">
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-amber-400" />
              <p className="text-sm">Running YOLO11s-seg inference...</p>
            </div>
          )}
          {result && (
            <img
              src={showOriginal ? previewUrl : result.annotated_image}
              alt="Segmentation result"
              className="max-h-[480px] w-full object-contain"
            />
          )}
        </div>

        {result && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard
              label="Panels Detected"
              value={result.num_panels}
              accent="text-amber-400"
            />
            <StatCard
              label="Avg Confidence"
              value={`${(result.avg_confidence * 100).toFixed(1)}%`}
            />
            <StatCard
              label="Coverage"
              value={`${result.total_coverage_pct}%`}
            />
            <StatCard
              label="Inference Time"
              value={`${result.inference_time_ms} ms`}
            />
            <StatCard
              label="Est. Capacity"
              value={`${estimatedCapacityKw.toFixed(2)} kWp`}
              accent="text-emerald-400"
            />
          </div>
        )}

        {result && result.detections.length > 0 && (
          <div className="mt-5 overflow-hidden rounded-xl border border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-slate-400">
                <tr>
                  <th className="px-4 py-2 font-medium">#</th>
                  <th className="px-4 py-2 font-medium">Confidence</th>
                  <th className="px-4 py-2 font-medium">Area (px²)</th>
                  <th className="px-4 py-2 font-medium">Area %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {result.detections.map((d, i) => (
                  <tr key={i} className="text-slate-300">
                    <td className="px-4 py-2">{i + 1}</td>
                    <td className="px-4 py-2">
                      {(d.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2">{d.area_px.toLocaleString()}</td>
                    <td className="px-4 py-2">{d.area_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
