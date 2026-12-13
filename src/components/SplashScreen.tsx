"use client";

import React, { useEffect, useState } from "react";

interface SplashScreenProps {
  forceShow?: boolean;
  onFinish?: () => void;
}

export function SplashScreen({ forceShow = false, onFinish }: SplashScreenProps) {
  const [phase, setPhase] = useState<"in" | "out" | "done">("in");

  useEffect(() => {
    if (!forceShow && typeof window !== "undefined") {
      const seen = sessionStorage.getItem("rainha_splash_seen");
      if (seen) {
        setPhase("done");
        return;
      }
      sessionStorage.setItem("rainha_splash_seen", "1");
    } else {
      setPhase("in");
    }

    // 1.5s fade-in + 0.6s destaque = 2.1s -> inicia 1.5s fade-out -> encerra em 3.6s
    const outTimer = setTimeout(() => setPhase("out"), 2100);
    const doneTimer = setTimeout(() => {
      setPhase("done");
      onFinish?.();
    }, 3600);

    return () => {
      clearTimeout(outTimer);
      clearTimeout(doneTimer);
    };
  }, [forceShow, onFinish]);

  if (phase === "done") return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#991B1B] via-[#B91C1C] to-[#7F1D1D] px-6 ${
        phase === "out" ? "animate-splash-out" : ""
      }`}
    >
      {/* Halo dourado suave atrás da logo */}
      <div className="relative flex flex-col items-center">
        <div className="absolute -inset-10 rounded-full bg-amber-400/25 blur-3xl animate-pulse" />
        <img
          src="/logo.png"
          alt="Rainha do Frangão"
          className="relative w-64 sm:w-80 h-auto drop-shadow-[0_18px_35px_rgba(0,0,0,0.45)] animate-splash-in"
        />
        <p className="relative mt-4 text-xs sm:text-sm font-semibold tracking-widest uppercase text-amber-200/95 animate-splash-in">
          Sabor Real • Pedidos, Delivery & WhatsApp IA
        </p>
      </div>
    </div>
  );
}
