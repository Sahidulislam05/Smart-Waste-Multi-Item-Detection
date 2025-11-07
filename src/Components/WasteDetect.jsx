import React, { useRef, useState } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

export default function WasteDetect() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const imgRef = useRef();
  const canvasRef = useRef();

  // COCO class → Waste type mapping
  const wasteMap = {
    banana: "Organic",
    apple: "Organic",
    orange: "Organic",
    bottle: "Plastic",
    cup: "Plastic",
    can: "Metal",
    laptop: "E-Waste",
    "cell phone": "E-Waste",
    keyboard: "E-Waste",
    mouse: "E-Waste",
  };

  async function handleImage(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Preview image
    const url = URL.createObjectURL(file);
    imgRef.current.src = url;

    imgRef.current.onload = async () => {
      setLoading(true);

      try {
        const model = await cocoSsd.load();
        const preds = await model.detect(imgRef.current);
        console.log("Predictions:", preds);
        setPredictions(preds);
        drawBoxes(preds);
      } catch (err) {
        console.error("Detection error:", err);
      }

      setLoading(false);
    };
  }

  function drawBoxes(preds) {
    const ctx = canvasRef.current.getContext("2d");
    const img = imgRef.current;

    canvasRef.current.width = img.naturalWidth;
    canvasRef.current.height = img.naturalHeight;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    preds.forEach((p) => {
      const [x, y, width, height] = p.bbox;
      const wasteType = wasteMap[p.class] || "Unknown";

      // Box
      ctx.strokeStyle =
        wasteType === "Organic"
          ? "#22c55e"
          : wasteType === "Plastic"
          ? "#3b82f6"
          : wasteType === "Metal"
          ? "#9ca3af"
          : wasteType === "E-Waste"
          ? "#ef4444"
          : "#ffff00";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);

      // Label
      ctx.fillStyle = ctx.strokeStyle;
      ctx.font = "16px sans-serif";
      ctx.fillText(
        `${p.class} → ${wasteType} (${(p.score * 100).toFixed(1)}%)`,
        x,
        y > 10 ? y - 5 : 10
      );
    });
  }

  return (
    <div className="p-6 text-center">
      <h1 className="text-2xl font-bold mb-4">
        ♻️ Smart Waste Multi-Item Detection
      </h1>

      <input
        type="file"
        accept="image/*"
        onChange={handleImage}
        className="mb-4 border p-2 rounded"
      />

      {loading && (
        <p className="text-blue-600 mb-2">Loading model & detecting...</p>
      )}

      <div className="relative inline-block">
        <img ref={imgRef} alt="upload" className="max-w-md block" />
        <canvas ref={canvasRef} className="absolute top-0 left-0" />
      </div>

      {predictions.length > 0 && (
        <div className="mt-4 text-left max-w-md mx-auto">
          <h2 className="font-semibold mb-2">Detected Objects:</h2>
          <ul className="list-disc ml-5">
            {predictions.map((p, i) => (
              <li key={i}>
                {p.class} → {wasteMap[p.class] || "Unknown"} —{" "}
                {(p.score * 100).toFixed(1)}%
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
