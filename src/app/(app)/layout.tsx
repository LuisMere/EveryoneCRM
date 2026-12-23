import { AppFrame } from "@/components/ui/app-frame";
import { MainNav } from "@/components/ui/main-nav";

/** Frame and navigation shared by every section that needs a session. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AppFrame>
      <div className="flex-1 md:flex md:gap-5 md:p-3">
        <MainNav />
        <main className="min-w-0 flex-1 px-4 pt-5 pb-32 md:px-2 md:pt-3 md:pb-6">{children}</main>
      </div>
    </AppFrame>
  );
}
