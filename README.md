# OBB-SolarVision

**Solar Panel Instance Segmentation — Web App**

A full-stack app for detecting and outlining solar panels in aerial/drone
imagery using a custom-trained YOLO11s-seg model, with capacity estimation
and a web UI to try it out. Built as a Mini Project for the B.Tech CSE
program at MIT-VPU.

- **Model**: YOLO11s-seg, trained on a custom-labeled aerial solar-panel
  dataset (training notebook: [solar_panel_segmentation.ipynb](solar_panel_segmentation.ipynb))
- **Backend**: FastAPI inference server ([backend/](backend/))
- **Frontend**: React + Vite + Tailwind UI ([frontend/](frontend/))
- **Report**: full project report under [docs/](docs/OBB_SolarVision_Report.docx)

```
Mini Project/
├── solar_panel_segmentation.ipynb   # training notebook (Colab)
├── backend/
│   ├── app.py                       # FastAPI inference server
│   ├── requirements.txt
│   ├── .venv/                       # Python virtual environment
│   └── models/
│       └── best.pt                  # trained weights
└── frontend/
    ├── src/
    │   ├── App.jsx                  # router setup
    │   ├── components/Layout.jsx    # nav bar + page frame
    │   └── pages/
    │       ├── Analyze.jsx          # upload + results + capacity estimate
    │       ├── HowItWorks.jsx       # plain-language pipeline explainer
    │       └── ModelInfo.jsx        # test-set metrics + what they mean
    └── ...                          # Vite + React + Tailwind project
```

## 1. Get your trained weights onto this machine

Training runs in Colab and saves to Google Drive at:
`MyDrive/pv_runs/yolo11s_seg/weights/best.pt`

To get it here:
1. Open [Google Drive](https://drive.google.com) in your browser.
2. Navigate to `pv_runs/yolo11s_seg/weights/`.
3. Right-click `best.pt` → **Download**.
4. Move the downloaded file into `backend/models/best.pt` in this project
   (rename it to exactly `best.pt` if your browser appended a number, e.g.
   `best (1).pt`).

The backend will refuse `/api/predict` requests with a clear error until this
file is in place.

## 2. Run the backend

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app:app --reload --port 8000
```

Visit `http://localhost:8000/api/health` — it should report
`"model_loaded": true` once `best.pt` is in place.

(If the venv doesn't exist yet: `python -m venv .venv` then
`.\.venv\Scripts\python.exe -m pip install -r requirements.txt`.)

> Note: this machine required disabling Windows **Smart App Control** to let
> PyTorch's native DLLs load — if you move this project to another machine
> and see an "Application Control policy has blocked this file" error, that's
> why.

## 3. Run the frontend

In a second terminal:

```powershell
cd frontend
npm install   # first time only
npm run dev
```

Open the printed `http://localhost:5173` URL. The dev server proxies
`/api/*` requests to the backend on port 8000, so both must be running.

## 4. Using the app

The app now has three pages (navigation bar at the top):

- **Analyze** — drag and drop (or click to browse) an aerial rooftop/solar-farm
  image, click **Run Segmentation**, and see:
  - the image with red outline polygons around each detected panel
  - panel count, average confidence, total coverage %, inference time, and an
    **estimated capacity** in kWp (panel count × an adjustable assumed
    wattage-per-panel — there's no reliable way to convert pixel area into
    real m² without knowing the image's ground resolution, so this is an
    editable estimate, not a precise measurement)
  - a per-detection table (confidence, pixel area, area %)
  - a toggle to compare against the original image, and a download button
- **How It Works** — a plain-language, step-by-step walkthrough of the whole
  pipeline (labeling → training → evaluation → serving → drawing outlines)
- **Model Performance** — the actual test-set metrics from training (Box/Mask
  precision, recall, mAP50, mAP50-95), with plain-language explanations of
  what each metric means

## Notes

- Inference runs on CPU by default unless your machine has a CUDA GPU with
  the matching PyTorch build installed — fine for single-image use.
- To deploy this beyond your own machine, the frontend would need to be built
  (`npm run build`) and served as static files, with `API_BASE` in
  `src/pages/Analyze.jsx` pointed at wherever the FastAPI backend is hosted.

## Team

- Avantika Marathe
- Arnav Gavhane
- Aamir ali Shaikh

## License

Licensed under the [MIT License](LICENSE).
