import React, { useEffect, useState } from "react";
import { FaCar } from "react-icons/fa";
import { resolveBrandLogo } from "../utils/brandLogo";

export default function BrandLogo({ make, size = 56 }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let active = true;
    resolveBrandLogo(make).then((data) => {
      if (active) setSrc(data);
    });
    return () => {
      active = false;
    };
  }, [make]);

  return (
    <div
      data-html2canvas-ignore
      className="flex shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white"
      style={{ width: size, height: size }}
    >
      {src ? (
        <img
          src={src}
          alt={make ? `${make} logo` : "Manufacturer logo"}
          className="h-full w-full object-contain p-1.5"
        />
      ) : (
        <FaCar className="text-2xl text-gray-400" aria-hidden="true" />
      )}
    </div>
  );
}
