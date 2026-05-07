import Link from "next/link";
import { FiArrowLeft, FiShield, FiUsers } from "react-icons/fi";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";

const pillars = [
  {
    title: "Market integrity",
    copy: "EDX aligns event market operations with transparent curation, verification rules, and auditable settlement flow.",
  },
  {
    title: "Governance-first workflow",
    copy: "Assembly outcomes influence product behavior across Markets, News, Office, and Finance so policy remains consistent.",
  },
  {
    title: "Operator transparency",
    copy: "Console, docs, and protocol rails provide clear controls, observability, and change accountability for ecosystem teams.",
  },
];

export default function AboutPage() {
  return (
    <div className="protocolPage">
      <header className="protocolTop">
        <BrandGeoCluster>
          <Link href="/" className="protocolBrand" aria-label="EDX Protocol home">
            <span className="protocolBrandCore">EDX</span>
            <span className="protocolBrandDivider" aria-hidden="true" />
            <span className="protocolBrandWord">About</span>
          </Link>
        </BrandGeoCluster>
        <nav className="protocolNav" aria-label="About navigation">
          <Link href="/" className="protocolNavLink protocolNavCta">
            <FiArrowLeft size={14} aria-hidden="true" />
            Back to Protocol
          </Link>
        </nav>
      </header>

      <main className="protocolMain">
        <section className="panel wire">
          <span className="protocolPill wireInner">
            <FiUsers size={14} aria-hidden="true" /> About EDX
          </span>
          <h1 className="protocolH1">Building attestable markets and journalism infrastructure.</h1>
          <p className="protocolLead">
            EDX is a coordinated stack for market creation, governance, reporter publishing, and treasury operations. Our goal is to
            keep data lineage and decision accountability visible across every product surface.
          </p>
        </section>

        <section className="panel wire">
          <div className="protocolSectionHead">
            <FiShield size={18} aria-hidden="true" />
            <h2 className="protocolH2">Core principles</h2>
          </div>
          <ul className="protocolGrid">
            {pillars.map((pillar) => (
              <li key={pillar.title} className="protocolTile wire" style={{ listStyle: "none" }}>
                <span className="protocolTileName">{pillar.title}</span>
                <span className="protocolTileHint">{pillar.copy}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
