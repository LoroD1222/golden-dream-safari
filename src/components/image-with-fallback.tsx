"use client";

import Image, {type ImageProps} from "next/image";
import {useState} from "react";

type ImageWithFallbackProps = Omit<ImageProps, "src"> & {
  src: string;
  fallbackSrc: string;
  fallbackAlt?: string;
};

export function ImageWithFallback({src, fallbackSrc, fallbackAlt, alt, ...props}: ImageWithFallbackProps) {
  const [activeSrc, setActiveSrc] = useState(src);

  return <Image {...props} alt={activeSrc === src ? alt : fallbackAlt ?? alt} src={activeSrc} onError={() => setActiveSrc(fallbackSrc)}/>;
}
