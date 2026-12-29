"use client";

import { useRef, useState } from "react";

// A face for the call form. The picture is shrunk to a small square in the
// browser, so a five-megabyte phone photo becomes a few kilobytes before it
// is sent anywhere.
export function PhotoField({ current }: { current: string }) {
  const [preview, setPreview] = useState(current);
  const [data, setData] = useState("");
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 320;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return setError("This browser couldn't read that picture. Try another one.");
      // centre-crop to a square
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      const out = canvas.toDataURL("image/jpeg", 0.84);
      URL.revokeObjectURL(url);
      setData(out);
      setPreview(out);
      setRemoved(false);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError("That file isn't a picture we can read. A normal phone photo works.");
    };
    img.src = url;
  }

  return (
    <div className="flex items-center gap-4">
      <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-card2 text-2xl text-faint">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          "?"
        )}
      </span>
      <div className="min-w-0">
        <input ref={input} type="file" accept="image/*" onChange={onFile} className="sr-only" id="caller-photo" />
        <div className="flex flex-wrap gap-2">
          <label htmlFor="caller-photo" className="btn btn-ghost cursor-pointer !px-3 !py-2 text-xs">
            {preview ? "Change photo" : "Add a photo"}
          </label>
          {preview && (
            <button
              type="button"
              className="rounded-lg px-3 py-2 text-xs font-semibold text-sub hover:text-err"
              onClick={() => {
                setPreview("");
                setData("");
                setRemoved(true);
                if (input.current) input.current.value = "";
              }}
            >
              Remove
            </button>
          )}
        </div>
        <p className="mt-1.5 text-xs text-faint">Your face, looking at the camera. It gets cropped to a square.</p>
        {error && <p className="mt-1 text-xs text-err">{error}</p>}
      </div>
      <input type="hidden" name="photo" value={data} />
      <input type="hidden" name="removePhoto" value={removed ? "1" : ""} />
    </div>
  );
}
