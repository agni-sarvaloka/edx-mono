import ProposalDetailClient from "./ProposalDetailClient";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ id: "sample-proposal" }];
}

export default function ProposalDetailPage() {
  return <ProposalDetailClient />;
}
