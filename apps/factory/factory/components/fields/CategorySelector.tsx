"use client";

const DATA: Record<string, string[]> = {
  Sports: ["Cricket", "Football", "Tennis"],
  Politics: ["Elections", "Policy", "Legislation"],
  Crypto: ["BTC", "ETH", "DeFi"],
  Entertainment: ["Movies", "TV", "Music"],
  Science: ["Space", "Health", "Climate"],
};

type Props = {
  domain: string;
  subcategory: string;
  onChange: (domain: string, subcategory: string) => void;
  locked?: boolean;
};

export function CategorySelector({ domain, subcategory, onChange, locked }: Props) {
  const options = DATA[domain] || [];
  return (
    <div className="panel">
      <strong>Category</strong>
      <div className="grid" style={{ marginTop: 8 }}>
        <select disabled={locked} value={domain} onChange={(e) => onChange(e.target.value, "")}>
          <option value="">Select domain</option>
          {Object.keys(DATA).map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select disabled={locked || !domain} value={subcategory} onChange={(e) => onChange(domain, e.target.value)}>
          <option value="">Select subcategory</option>
          {options.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      {locked ? <p className="status">Locked after curator accepts.</p> : null}
    </div>
  );
}
