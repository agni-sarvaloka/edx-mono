import DiscussionDetailClient from "./DiscussionDetailClient";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ id: "sample-discussion" }];
}

export default function DiscussionDetailPage() {
  return <DiscussionDetailClient />;
}
