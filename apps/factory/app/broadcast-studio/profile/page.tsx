"use client";

import { useRouter } from "next/navigation";
import { BrandGeoCluster } from "../../../../shared/BrandGeoCluster";
import { OfficeCenterNav } from "../../../../shared/OfficeCenterNav";

export default function BroadcastStudioProfilePage() {
  const router = useRouter();

  return (
    <main className="page">
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand">
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">Profile</span>
            </div>
          </BrandGeoCluster>
        </div>
        <OfficeCenterNav />
        <div className="topbarRight">
          <button type="button" className="profileBackButton" onClick={() => router.push("/broadcast-studio")}>
            Back to Studio
          </button>
        </div>
      </header>
      <section className="panel" style={{ marginTop: 16 }}>
        <h1 className="sectionTitle">Account</h1>
        <p className="status" style={{ marginTop: 8 }}>
          Creator profile, brand safety approvals, payout rails, and syndication entitlements.
        </p>
      </section>
    </main>
  );
}
