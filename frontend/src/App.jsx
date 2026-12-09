import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Analyze from "./pages/Analyze.jsx";
import HowItWorks from "./pages/HowItWorks.jsx";
import ModelInfo from "./pages/ModelInfo.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Analyze />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/model" element={<ModelInfo />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
