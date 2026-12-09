const metricExplainers = [
  {
    key: "Precision",
    plain: "Of everything the model called a solar panel, how much actually was one.",
    analogy: 'A high precision means few "false alarms" - it rarely marks something as a panel when it isn\'t.',
  },
  {
    key: "Recall",
    plain: "Of all the real solar panels in the image, how many the model actually found.",
    analogy: "A high recall means it rarely misses a panel that's really there.",
  },
  {
    key: "mAP50",
    plain: "An overall accuracy score, counting a detection as correct if its outline overlaps the real panel by at least 50%.",
    analogy: "Think of it as a single \"how good is this model, overall\" grade.",
  },
  {
    key: "mAP50-95",
    plain: "The same idea as mAP50, but stricter - it averages accuracy across overlap thresholds from 50% up to 95%.",
    analogy: "A tougher, more demanding version of the same grade - rewards tightly-fitting outlines, not just roughly-right ones.",
  },
];

const results = {
  box: { precision: 97.2, recall: 89.4, map50: 94.5, map5095: 76.3 },
  mask: { precision: 98.4, recall: 90.5, map50: 96.9, map5095: 85.1 },
};

function ResultRow({ label, box, mask }) {
  return (
    <tr className="text-slate-300">
      <td className="px-4 py-3 font-medium text-slate-200">{label}</td>
      <td className="px-4 py-3">{box}%</td>
      <td className="px-4 py-3">{mask}%</td>
    </tr>
  );
}

export default function ModelInfo() {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">
        Model Performance
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-slate-400">
        These numbers come from evaluating the trained model on the{" "}
        <strong className="text-slate-300">test set</strong> - images it never
        saw during training - so they're an honest estimate of real-world
        performance.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-400">
          Model: YOLO11s-seg
        </span>
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-slate-300">
          Task: Instance Segmentation
        </span>
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-slate-300">
          Class: solar_panel (1 class)
        </span>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Metric</th>
              <th className="px-4 py-3 font-medium">Box</th>
              <th className="px-4 py-3 font-medium">Mask</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            <ResultRow
              label="Precision"
              box={results.box.precision}
              mask={results.mask.precision}
            />
            <ResultRow
              label="Recall"
              box={results.box.recall}
              mask={results.mask.recall}
            />
            <ResultRow
              label="mAP50"
              box={results.box.map50}
              mask={results.mask.map50}
            />
            <ResultRow
              label="mAP50-95"
              box={results.box.map5095}
              mask={results.mask.map5095}
            />
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        "Box" scores the rectangular bounding box around each panel; "Mask"
        scores the precise pixel-level outline - the number this app actually
        relies on, since we draw outlines, not boxes.
      </p>

      <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-slate-400">
        What these metrics actually mean
      </h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {metricExplainers.map((m) => (
          <div
            key={m.key}
            className="rounded-xl border border-white/10 bg-white/5 p-4"
          >
            <p className="text-sm font-semibold text-amber-400">{m.key}</p>
            <p className="mt-1.5 text-sm text-slate-300">{m.plain}</p>
            <p className="mt-1.5 text-xs text-slate-500">{m.analogy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
