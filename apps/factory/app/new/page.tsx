"use client";

import { Suspense } from "react";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";
import FactoryNewWorkspace from "./FactoryNewWorkspace";

function NewPageFallback() {
  return (
    <main className="page">
      <header className="topbar">
        <BrandGeoCluster>
          <div className="brand">
            <span className="brandCore">EDX</span>
            <span className="brandDivider" aria-hidden="true" />
            <span className="brandApp">Office</span>
          </div>
        </BrandGeoCluster>
      </header>
      <p className="status" style={{ padding: 24 }}>
        Loading workspace…
      </p>
    </main>
  );
}

export default function FactoryNewPage() {
  return (
    <Suspense fallback={<NewPageFallback />}>
      <FactoryNewWorkspace />
    </Suspense>
  );
}
