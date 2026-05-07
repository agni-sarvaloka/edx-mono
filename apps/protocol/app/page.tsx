import Link from "next/link";
import { FiArrowRight, FiCpu, FiLayers, FiShield } from "react-icons/fi";
import { BrandGeoCluster } from "../../shared/BrandGeoCluster";

const surfaces = [
  { name: "Markets", href: "http://localhost:3006", hint: "Trading surface" },
  { name: "News", href: "http://localhost:3003", hint: "Reporter signals" },
  { name: "Office", href: "http://localhost:3007", hint: "Markets, newsdesk & studio" },
  { name: "Finance", href: "http://localhost:3004", hint: "Treasury transparency" },
  { name: "Assembly", href: "http://localhost:3002", hint: "Governance & resolutions" },
  { name: "Public Newsdesk", href: "http://localhost:3007/newsdesk", hint: "Editorial desk & columns" },
  { name: "Broadcast Studio", href: "http://localhost:3007/broadcast-studio", hint: "Visual syndication" },
  { name: "Console", href: "http://localhost:3001", hint: "Developer SDKs, keys, and tooling" },
  { name: "Docs", href: "http://localhost:3005", hint: "Technical & dev guides" },
  { name: "Protocol", href: "http://localhost:3010", hint: "Protocol landing & rails" },
];

export default function ProtocolLandingPage() {
  return (
    <div className="protocolPage">
      <header className="protocolTop">
        <BrandGeoCluster>
          <Link href="/" className="protocolBrand" aria-label="EDX Protocol home">
            <span className="protocolBrandCore">EDX</span>
            <span className="protocolBrandDivider" aria-hidden="true" />
            <span className="protocolBrandWord">Protocol</span>
          </Link>
        </BrandGeoCluster>
        <nav className="protocolNav" aria-label="Primary">
          <a href="http://localhost:3005" className="protocolNavLink">
            Docs
          </a>
          <a href="http://localhost:3006" className="protocolNavLink protocolNavCta">
            Open Markets
            <FiArrowRight size={14} aria-hidden="true" />
          </a>
        </nav>
      </header>

      <main className="protocolMain">
        <section className="protocolHero panel wire">
          <span className="protocolPill wireInner">
            <FiCpu size={14} aria-hidden="true" /> Protocol layer
          </span>
          <h1 className="protocolH1">Markets, assembly, and attestable journalism on one rail.</h1>
          <p className="protocolLead">
            EDX coordinates open market creation, governance outcomes, reporter content, and treasury flow. Pick a surface below and
            start from EDX Protocol as the main entrypoint.
          </p>
          <div className="protocolHeroActions">
            <a href="http://localhost:3006" className="protocolBtn protocolBtnPrimary">
              Open Markets
              <FiArrowRight size={16} aria-hidden="true" />
            </a>
            <a href="http://localhost:3005" className="protocolBtn protocolBtnGhost">
              Browse docs
            </a>
          </div>
        </section>

        <section className="protocolSection">
          <div className="protocolSectionHead">
            <FiLayers size={18} aria-hidden="true" />
            <h2 className="protocolH2">Product surfaces</h2>
          </div>
          <p className="protocolMuted">Each app runs locally on its own port during development.</p>
          <ul className="protocolGrid">
            {surfaces.map((s) => (
              <li key={s.name}>
                <a href={s.href} className="protocolTile wire">
                  <span className="protocolTileName">{s.name}</span>
                  <span className="protocolTileHint">{s.hint}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="protocolFoot panel wire">
          <div className="protocolFootInner">
            <FiShield size={18} aria-hidden="true" />
            <div>
              <h3 className="protocolH3">Governance-first defaults</h3>
              <p className="protocolMuted protocolFootCopy">
                Factory listings follow Assembly outcomes; Markets, Finance, and reporters share the same attestable metadata story.
                Use Docs for contract and API references.
              </p>
            </div>
            <a href="http://localhost:3002" className="protocolBtn protocolBtnGhost protocolBtnSm">
              Open Assembly
            </a>
          </div>
        </section>
      </main>

      <footer className="protocolFooter">
        <span>EDX Protocol</span>
        <span className="protocolFooterDot" aria-hidden="true" />
        <span>localhost:3010</span>
      </footer>
    </div>
  );
}
