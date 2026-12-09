const steps = [
  {
    icon: "🖼️",
    title: "1. Collect labeled images",
    short: "Aerial photos + hand-made panel masks",
    body: "We start with aerial photos of rooftops and solar farms. For each photo, there's also a black-and-white mask image where white pixels mark exactly where the solar panels are. This is the \"answer key\" the model learns from.",
  },
  {
    icon: "✂️",
    title: "2. Turn masks into outlines",
    short: "Pixels → precise polygon shapes",
    body: "A plain mask is just a blob of white pixels - not very useful for teaching a model shapes. We trace the outline of each white blob and simplify it into a clean polygon (a list of corner points), which is what the model is actually trained to predict.",
  },
  {
    icon: "📦",
    title: "3. Split into train / val / test",
    short: "70% / 15% / 15%",
    body: "The images are split into three groups: one the model learns from (train), one used to check progress during training (validation), and one kept completely hidden until the very end to measure real performance (test). This keeps the final score honest.",
  },
  {
    icon: "🧠",
    title: "4. Train the YOLO11s-seg model",
    short: "Show it thousands of examples, let it learn",
    body: "YOLO11s-seg is a neural network built for \"instance segmentation\" - finding every separate object in an image and outlining each one individually. During training, it repeatedly guesses where the panels are, checks how wrong it was against the real outlines, and adjusts itself to do better next time. Since aerial photos have no fixed \"up\" direction, we also randomly rotate and flip images during training so the model isn't confused by panel orientation.",
  },
  {
    icon: "✅",
    title: "5. Evaluate on unseen images",
    short: "Precision, Recall, mAP",
    body: "Once training finishes, the model is tested on the images it has never seen (the test set). This tells us, honestly, how well it would perform on new, real-world photos - see the Model Performance page for the actual numbers.",
  },
  {
    icon: "⚡",
    title: "6. Serve it behind an API",
    short: "FastAPI backend + trained weights",
    body: "The trained model is saved as a weights file and loaded into a small Python server (FastAPI). When you upload a photo on the Analyze page, that server runs the image through the model and sends back the results.",
  },
  {
    icon: "🔴",
    title: "7. Draw outlines & compute stats",
    short: "Polygons, confidence, coverage, capacity",
    body: "For every panel the model finds, we draw a red outline around its exact shape (not just a box), and compute simple statistics: how many panels, how confident the model is, what fraction of the image they cover, and a rough estimated power capacity.",
  },
];

export default function HowItWorks() {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">How This Works</h2>
      <p className="mt-2 max-w-3xl text-sm text-slate-400">
        A plain-language walkthrough of the pipeline behind this app, from raw
        aerial photos to the outlined results you see on the Analyze page.
      </p>

      <div className="mt-8 space-y-4">
        {steps.map((step) => (
          <div
            key={step.title}
            className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400/20 to-orange-600/20 text-2xl">
              {step.icon}
            </div>
            <div>
              <h3 className="font-semibold text-slate-100">{step.title}</h3>
              <p className="mt-0.5 text-xs font-medium uppercase tracking-wider text-amber-400/80">
                {step.short}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {step.body}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
