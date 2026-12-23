"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { holdVisit, isNewVisit, startVisit } from "./visit";

/** Sends a new visit to the start page, where the demo begins again with the original examples. */
export function VisitGuard() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    let release = () => {};
    isNewVisit().then((isNew) => {
      if (!active) return;
      if (isNew) {
        router.replace("/");
        return;
      }
      startVisit();
      release = holdVisit();
    });
    return () => {
      active = false;
      release();
    };
  }, [router]);

  return null;
}
