"use client";

import { useState } from "react";
import type { Position } from "@/lib/dojos";

const LOCATION_TIMEOUT_MS = 10000;
const LOCATION_MAX_AGE_MS = 5 * 60 * 1000;

// 버튼을 눌렀을 때만 위치를 묻는다. 좌표는 이 화면의 메모리에만 두고 저장하거나 보내지 않는다.
export function useMyPosition() {
  const [position, setPosition] = useState<Position | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  const request = () => {
    if (!navigator.geolocation) return setStatus("error");
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude });
        setStatus("idle");
      },
      () => setStatus("error"),
      { timeout: LOCATION_TIMEOUT_MS, maximumAge: LOCATION_MAX_AGE_MS },
    );
  };

  return { position, status, request, clear: () => setPosition(null) };
}
