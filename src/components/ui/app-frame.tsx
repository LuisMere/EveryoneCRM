import type { ReactNode } from "react";
import { BackdropShapes } from "./backdrop-shapes";

/** On large screens the app is an island over a background with shapes. On small ones it fills the screen. */
export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:p-(--island-gap)">
      <BackdropShapes />
      <div className="flex flex-1 flex-col md:rounded-[36px] md:border md:border-frame-line md:bg-frame-glass md:p-2">
        <div className="flex flex-1 flex-col bg-canvas md:rounded-[28px]">{children}</div>
      </div>
    </div>
  );
}
