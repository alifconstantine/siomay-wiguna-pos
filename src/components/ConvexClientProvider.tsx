"use client";

import { ConvexProvider, ConvexReactClient, useMutation } from "convex/react";
import { MotionConfig } from "motion/react";
import { useEffect, useRef } from "react";
import { api } from "@convex/_generated/api";
import { CustomerUiProvider } from "@/components/CustomerUiContext";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL!;
const convex = new ConvexReactClient(convexUrl);

function AutoSeeder() {
  const ensureSeeded = useMutation(api.seed.ensureSeeded);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    ensureSeeded().catch(() => {
      // ignore transient network errors on initial mount
    });
  }, [ensureSeeded]);

  return null;
}

export function ConvexClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConvexProvider client={convex}>
      <MotionConfig reducedMotion="user">
        <AutoSeeder />
        <CustomerUiProvider>{children}</CustomerUiProvider>
      </MotionConfig>
    </ConvexProvider>
  );
}
