"use client";

import { MotionConfig as MotionConfigProvider } from "motion/react";

export function MotionConfig({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfigProvider reducedMotion="user">
      {children}
    </MotionConfigProvider>
  );
}
