import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { SiteContactProvider } from "@/components/site-contact-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StaffAdminBar, useStaffSession } from "@/components/staff-admin-bar";
import { orgJsonLd } from "@/lib/seo";

export function SiteLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const staff = useStaffSession();
  const bare = pathname.startsWith("/internal") || pathname.startsWith("/admin") || pathname.startsWith("/login");

  if (bare) {
    return <div className="min-h-dvh bg-paper">{children}</div>;
  }

  return (
    <SiteContactProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: orgJsonLd() }} />
      <div className="flex min-h-dvh flex-col bg-paper">
        {staff ? <StaffAdminBar staff={staff} /> : null}
        <SiteHeader hasAdminBar={Boolean(staff)} />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <MobileCtaBar />
      </div>
    </SiteContactProvider>
  );
}
