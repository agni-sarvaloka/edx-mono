"use client";

export function FeeBreakdown({
  platform,
  curator,
  gas,
}: {
  platform: number;
  curator: number;
  gas: number;
}) {
  const total = platform + curator + gas;
  return (
    <div className="panel">
      <h4 style={{ marginTop: 0 }}>Fee Breakdown</h4>
      <ul className="metricList">
        <li><span className="metricLabel">Platform fee</span><span className="metricValue">{platform.toFixed(4)} ETH</span></li>
        <li><span className="metricLabel">Curator fee</span><span className="metricValue">{curator.toFixed(4)} ETH</span></li>
        <li><span className="metricLabel">Gas</span><span className="metricValue">~{gas.toFixed(4)} ETH</span></li>
        <li><span className="metricLabel"><strong>Total</strong></span><span className="metricValue"><strong>{total.toFixed(4)} ETH</strong></span></li>
      </ul>
    </div>
  );
}
