"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { FiAlertCircle, FiAward, FiFileText, FiGrid, FiInfo, FiMessageSquare, FiRss, FiShield, FiTarget, FiUsers, FiX } from "react-icons/fi";
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from "react-simple-maps";
import { WalletControl } from "../../shared/WalletControl";
import { ProfileAvatarLink } from "../../shared/ProfileAvatarLink";
import { AppLauncherMenu } from "../../shared/AppLauncherMenu";
import { HeaderSearchBar } from "../../shared/HeaderSearchBar";
import { HowItWorksTrigger } from "../../shared/HowItWorksTrigger";
import { HeaderNotifications } from "../../shared/HeaderNotifications";
import { getPreferredEvmProvider } from "../../shared/evmProvider";
import { SidebarRailCollapseButton } from "../../shared/SidebarRailCollapseButton";
import { SidebarRailCollapsePortal } from "../../shared/SidebarRailCollapsePortal";
import { useRailSeamPosition } from "../../shared/useRailSeamPosition";
import { clearWalletSession, persistWalletSession, restoreWalletSession } from "../../shared/walletSession";
import { BrandGeoCluster } from "../../shared/BrandGeoCluster";
import { SidebarCreateAction, type SidebarCreateEntry } from "../../shared/SidebarCreateAction";
import { useWorkspaceShellHeight } from "../../shared/useWorkspaceShellHeight";
import { localAppUrl } from "../../shared/localAppUrl";

const API_BASE = localAppUrl(process.env.NEXT_PUBLIC_API_URL, 4000);
const NEWS_URL = localAppUrl(process.env.NEXT_PUBLIC_NEWS_URL, 3003);
const MARKET_URL = localAppUrl(process.env.NEXT_PUBLIC_MARKET_URL, 3006);
const OFFICE_URL = localAppUrl(process.env.NEXT_PUBLIC_OFFICE_URL, 3007);
const ASSEMBLY_URL = localAppUrl(process.env.NEXT_PUBLIC_ASSEMBLY_URL, 3002);
const FINANCE_URL = localAppUrl(process.env.NEXT_PUBLIC_FINANCE_URL, 3004);
const WORLD_GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
const DELEGATE_COUNTRY_POINTS: Record<string, { name: string; iso3: string; coordinates: [number, number] }> = {
  IN: { name: "India", iso3: "IND", coordinates: [78.9629, 20.5937] },
  US: { name: "United States", iso3: "USA", coordinates: [-98.5795, 39.8283] },
  FR: { name: "France", iso3: "FRA", coordinates: [2.2137, 46.2276] },
  SG: { name: "Singapore", iso3: "SGP", coordinates: [103.8198, 1.3521] },
};

function countryFlag(code: string) {
  if (code === "IN") return "🇮🇳";
  if (code === "US") return "🇺🇸";
  if (code === "FR") return "🇫🇷";
  if (code === "SG") return "🇸🇬";
  return "🏳️";
}

function countryDisplay(code: string) {
  const name = DELEGATE_COUNTRY_POINTS[code]?.name || code;
  return `${countryFlag(code)} ${name}`;
}
type ForumModule = "Discussions" | "Proposals" | "Referendums" | "Resolutions" | "Disputes" | "Delegates" | "Arbitrators";
type AssemblyChamber = "forum" | "house" | "tribunal";

function chamberForModule(m: ForumModule): AssemblyChamber {
  if (m === "Discussions") return "forum";
  if (m === "Delegates" || m === "Proposals" || m === "Referendums") return "house";
  return "tribunal";
}

function sidebarModulesForChamber(c: AssemblyChamber): ForumModule[] {
  if (c === "forum") return ["Discussions"];
  if (c === "house") return ["Delegates", "Proposals", "Referendums"];
  return ["Resolutions", "Disputes", "Arbitrators"];
}

function sidebarLabelForModule(m: ForumModule): string {
  if (m === "Discussions") return "Discussion";
  if (m === "Resolutions") return "Resolution";
  return m;
}
const NAV_ITEMS = [
  { key: "news", label: "EDX News", href: NEWS_URL, glyph: "N" },
  { key: "market", label: "EDX Markets", href: MARKET_URL, glyph: "M" },
  { key: "office", label: "EDX Office", href: OFFICE_URL, glyph: "◇" },
  { key: "forum", label: "EDX Assembly", href: ASSEMBLY_URL, glyph: "A" },
  { key: "reserve", label: "EDX Finance", href: FINANCE_URL, glyph: "R" },
];

function WireIcon({
  shape,
}: {
  shape: "discussions" | "proposals" | "referendums" | "disputes" | "module" | "feed" | "delegates" | "arbitrators";
}) {
  if (shape === "discussions") return <FiMessageSquare size={18} aria-hidden="true" />;
  if (shape === "proposals") return <FiFileText size={18} aria-hidden="true" />;
  if (shape === "referendums") return <FiTarget size={18} aria-hidden="true" />;
  if (shape === "disputes") return <FiAlertCircle size={18} aria-hidden="true" />;
  if (shape === "delegates") return <FiUsers size={18} aria-hidden="true" />;
  if (shape === "arbitrators") return <FiShield size={18} aria-hidden="true" />;
  if (shape === "feed") return <FiRss size={18} aria-hidden="true" />;
  return <FiGrid size={18} aria-hidden="true" />;
}

const INITIAL_DISCUSSIONS = [
  { id: "d-101", topic: "Oracle benchmark weighting update", author: "curator_alan", category: "Risk", summary: "Rebalance benchmark source weights.", replies: 42, lastActivity: "2m ago", status: "Active" },
  { id: "d-102", topic: "Liquidity depth concerns on EDX-ETH-042", author: "maker_delta", category: "Liquidity", summary: "Discuss maker incentive update.", replies: 28, lastActivity: "5m ago", status: "Active" },
  { id: "d-103", topic: "Reporter reputation threshold revision", author: "reporter_zen", category: "Governance", summary: "Threshold tune-up proposal.", replies: 17, lastActivity: "8m ago", status: "Review" },
];

const INITIAL_REFERENDUMS = [
  {
    id: "ref-701",
    title: "Raise minimum liquidity depth coefficient (global)",
    topic: "Economic Parameter",
    stage: "Voting",
    votesFor: 8420,
    votesAgainst: 2100,
    quorumProgress: "78%",
    endsIn: "3d",
  },
  {
    id: "ref-702",
    title: "Protocol fee burn redirect to insurance module",
    topic: "Protocol",
    stage: "Upcoming",
    votesFor: 0,
    votesAgainst: 0,
    quorumProgress: "—",
    endsIn: "—",
  },
  {
    id: "ref-703",
    title: "Amend arbitrator selection window",
    topic: "Tribunal Rules",
    stage: "Closed",
    votesFor: 12840,
    votesAgainst: 920,
    quorumProgress: "100%",
    endsIn: "Ended",
  },
];

const INITIAL_PROPOSALS = [
  {
    id: "p-901",
    title: "List Election-Outcome-IND-2026 market",
    category: "New Market",
    stage: "Voting",
    votesFor: 12420,
    votesAgainst: 1100,
    eta: "16h",
    submittedForListing: true,
  },
  {
    id: "p-902",
    title: "Adjust maker incentive coefficient to 0.87",
    category: "Liquidity",
    stage: "Discussion",
    votesFor: 0,
    votesAgainst: 0,
    eta: "Draft",
    submittedForListing: true,
  },
  {
    id: "p-903",
    title: "Enable cross-chain fee checkpoint v2",
    category: "Protocol",
    stage: "Queued",
    votesFor: 9840,
    votesAgainst: 3200,
    eta: "4h",
    submittedForListing: true,
  },
];

const INITIAL_RESOLUTIONS = [
  { id: "r-301", subject: "Reporter attribution policy clarification", decision: "Accepted", effectiveAt: "2026-05-05 18:20 UTC" },
  { id: "r-302", subject: "Emergency pause scope for market M-119", decision: "Accepted", effectiveAt: "2026-05-05 17:10 UTC" },
  { id: "r-303", subject: "Dispute appeals maximum window", decision: "Rejected", effectiveAt: "2026-05-05 15:55 UTC" },
];

const INITIAL_ARBITRATORS = [
  { id: "arb-001", name: "M. Laurent", jurisdiction: "EU / FR", cohort: "Senior", status: "Active" },
  { id: "arb-002", name: "A. Rao", jurisdiction: "IN / SG", cohort: "Senior", status: "Active" },
  { id: "arb-003", name: "J. Mercer", jurisdiction: "US / UK", cohort: "Standby", status: "On rotation" },
  { id: "arb-004", name: "K. Zhou", jurisdiction: "APAC", cohort: "Junior", status: "Training" },
];

const INITIAL_DISPUTES = [
  { id: "x-701", marketId: "M-119", reporter: "rep_042", reason: "Benchmark evidence mismatch", status: "In Review" },
  { id: "x-702", marketId: "M-123", reporter: "rep_014", reason: "Duplicate media source claim", status: "Escalated" },
  { id: "x-703", marketId: "M-111", reporter: "rep_201", reason: "Late submission scoring appeal", status: "Pending" },
];

const INITIAL_DELEGATES = [
  { id: "del-in-001", country: "IN", stake: 198000, rank: 3, curatorEligible: "Yes", activeMarkets: 21 },
  { id: "del-us-014", country: "US", stake: 164000, rank: 11, curatorEligible: "Yes", activeMarkets: 25 },
  { id: "del-fr-009", country: "FR", stake: 71000, rank: 26, curatorEligible: "No", activeMarkets: 13 },
  { id: "del-sg-004", country: "SG", stake: 93000, rank: 18, curatorEligible: "Yes", activeMarkets: 9 },
];

export default function ForumPage() {
  const activeApp = NAV_ITEMS.find((i) => i.key === "forum")!;
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeModule, setActiveModule] = useState<ForumModule>("Discussions");
  const [proposalId, setProposalId] = useState("");
  const [voteChoice, setVoteChoice] = useState("For");
  const [votingPower, setVotingPower] = useState("1000");
  const [discussionTopic, setDiscussionTopic] = useState("Cross-chain settlement latency review");
  const [discussionAuthor, setDiscussionAuthor] = useState("delegate_user");
  const [discussionCategory, setDiscussionCategory] = useState("General");
  const [discussionTags, setDiscussionTags] = useState("governance,policy");
  const [discussionStatus, setDiscussionStatus] = useState("");
  const [creatingDiscussion, setCreatingDiscussion] = useState(false);
  const [discussionQuery, setDiscussionQuery] = useState("");
  const [discussionFilterCategory, setDiscussionFilterCategory] = useState("All");
  const [discussionFilterStatus, setDiscussionFilterStatus] = useState("All");
  const [discussionSort, setDiscussionSort] = useState("recent");
  const [proposalQuery, setProposalQuery] = useState("");
  const [proposalFilterStage, setProposalFilterStage] = useState("All");
  const [proposalFilterCategory, setProposalFilterCategory] = useState("All");
  const [proposalSort, setProposalSort] = useState("votes");
  const [referendumQuery, setReferendumQuery] = useState("");
  const [referendumFilterStage, setReferendumFilterStage] = useState("All");
  const [referendumFilterTopic, setReferendumFilterTopic] = useState("All");
  const [referendumSort, setReferendumSort] = useState("votes");
  const [resolutionText, setResolutionText] = useState("");
  const [disputeText, setDisputeText] = useState("");
  const [result, setResult] = useState<any>(null);
  const [activityFeed, setActivityFeed] = useState<string[]>([
    "governance_bot: proposal p-903 moved to queued state",
    "moderator_node: dispute x-701 evidence packet verified",
    "assembly_stream: 18 new comments on d-101",
  ]);
  const [discussions, setDiscussions] = useState(INITIAL_DISCUSSIONS);
  const [proposals, setProposals] = useState(INITIAL_PROPOSALS);
  const [resolutions, setResolutions] = useState(INITIAL_RESOLUTIONS);
  const [disputes, setDisputes] = useState(INITIAL_DISPUTES);
  const [referendums] = useState(INITIAL_REFERENDUMS);
  const [arbitrators] = useState(INITIAL_ARBITRATORS);
  const [delegates, setDelegates] = useState(INITIAL_DELEGATES);
  const [delegateIdInput, setDelegateIdInput] = useState("del-in-new");
  const [delegateCountryInput, setDelegateCountryInput] = useState("IN");
  const [delegateStakeInput, setDelegateStakeInput] = useState("25000");
  const [currentDelegateId, setCurrentDelegateId] = useState("del-fr-009");
  const [currentDelegateCountry, setCurrentDelegateCountry] = useState("FR");
  const [currentDelegateStake, setCurrentDelegateStake] = useState("71000");
  const [currentDelegateRank, setCurrentDelegateRank] = useState("26");
  const [delegateFlowResult, setDelegateFlowResult] = useState("");
  const [showBecomeDelegateFlow, setShowBecomeDelegateFlow] = useState(false);
  const [showDelegatesGuide, setShowDelegatesGuide] = useState(false);
  const [showPrivilegesPopup, setShowPrivilegesPopup] = useState(false);
  const [selectedDelegateCountry, setSelectedDelegateCountry] = useState("IN");
  const [delegateSearch, setDelegateSearch] = useState("");
  const [delegateEligibilityFilter, setDelegateEligibilityFilter] = useState("All");
  const [delegateSort, setDelegateSort] = useState("stake_desc");
  const [delegatePage, setDelegatePage] = useState(1);
  const [delegateMapZoom, setDelegateMapZoom] = useState(1.55);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");

  useEffect(() => {
    async function bootstrap() {
      try {
        const [d, p, r, x, g] = await Promise.all([
          fetch(`${API_BASE}/governance/discussions`).then((res) => res.json()),
          fetch(`${API_BASE}/governance/proposals`).then((res) => res.json()),
          fetch(`${API_BASE}/governance/resolutions`).then((res) => res.json()),
          fetch(`${API_BASE}/governance/disputes`).then((res) => res.json()),
          fetch(`${API_BASE}/governance/delegates`).then((res) => res.json()),
        ]);
        if (Array.isArray(d) && d.length) setDiscussions(d);
        if (Array.isArray(p) && p.length) {
          setProposals(
            p.map((item) => ({
              ...item,
              stage: item.stage || item.status || "Discussion",
            })),
          );
        }
        if (Array.isArray(r) && r.length) setResolutions(r);
        if (Array.isArray(x) && x.length) setDisputes(x);
        if (Array.isArray(g) && g.length) setDelegates(g);
      } catch {
        setResult({ message: "Unable to fetch governance data from API. Showing local fallback." });
      }
    }
    bootstrap();

    const timer = setInterval(() => {
      setActivityFeed((prev) => {
        const next = [
          `live_feed_${Date.now() % 10000}: assembly heartbeat ${new Date().toLocaleTimeString()}`,
          ...prev,
        ];
        return next.slice(0, 6);
      });
      setDiscussions((prev) =>
        prev.map((item, idx) =>
          idx === 0 ? { ...item, replies: item.replies + 1, lastActivity: "just now" } : item,
        ),
      );
      setDelegates((prev) =>
        prev.map((item, idx) =>
          idx === 0 ? { ...item, stake: item.stake + 100 } : item,
        ),
      );
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const session = restoreWalletSession();
    if (!session) return;
    setWalletAddress(session.address);
    setWalletChain(session.chain);
    setWalletStatus("Wallet restored.");
  }, []);

  useEffect(() => {
    if (!walletAddress) {
      clearWalletSession();
      return;
    }
    persistWalletSession(walletAddress, walletChain);
  }, [walletAddress, walletChain]);

  useEffect(() => {
    if (!menuOpen || typeof document === "undefined") return;
    document.body.classList.add("edxScrollbarLock");
    return () => document.body.classList.remove("edxScrollbarLock");
  }, [menuOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqMobile = window.matchMedia("(max-width: 900px)");
    const mqMid = window.matchMedia("(max-width: 1320px)");

    const update = () => {
      setIsMobile(mqMobile.matches);
      setIsMid(mqMid.matches);
      if (mqMobile.matches) setSidebarCollapsed(false);
    };

    update();
    mqMobile.addEventListener("change", update);
    mqMid.addEventListener("change", update);
    return () => {
      mqMobile.removeEventListener("change", update);
      mqMid.removeEventListener("change", update);
    };
  }, []);

  const shellGap = "clamp(8px, 1.1vw, 14px)";
  const collapsedRailPx = 56;
  const shellGridStyle = isMobile
    ? undefined
    : sidebarCollapsed
      ? isMid
        ? { gridTemplateColumns: `${collapsedRailPx}px minmax(0, 1fr)`, gap: shellGap }
        : { gridTemplateColumns: `${collapsedRailPx}px minmax(0, 1fr) minmax(220px, 340px)`, gap: shellGap }
      : isMid
        ? { gridTemplateColumns: "minmax(176px, 252px) minmax(0, 1fr)", gap: shellGap }
        : { gridTemplateColumns: "minmax(176px, 252px) minmax(0, 1fr) minmax(220px, 340px)", gap: shellGap };

  const railSeam = useRailSeamPosition(!isMobile, { sidebarCollapsed, isMid });
  const { pageStyle, shellStyle } = useWorkspaceShellHeight(shellGridStyle);

  const discussionCategories = useMemo(() => {
    const values = discussions.map((d: any) => d.category).filter(Boolean);
    return ["All", ...Array.from(new Set(values))];
  }, [discussions]);

  const proposalCategories = useMemo(() => {
    const values = proposals.map((p: any) => p.category).filter(Boolean);
    return ["All", ...Array.from(new Set(values))];
  }, [proposals]);

  const proposalStages = useMemo(() => {
    const values = proposals.map((p: any) => p.stage || p.status).filter(Boolean);
    return ["All", ...Array.from(new Set(values))];
  }, [proposals]);

  const visibleDiscussions = useMemo(() => {
    const q = discussionQuery.trim().toLowerCase();
    const filtered = discussions.filter((item: any) => {
      const matchesQ =
        !q ||
        String(item.topic || "").toLowerCase().includes(q) ||
        String(item.author || "").toLowerCase().includes(q) ||
        String(item.summary || "").toLowerCase().includes(q);
      const matchesCategory = discussionFilterCategory === "All" || item.category === discussionFilterCategory;
      const matchesStatus = discussionFilterStatus === "All" || item.status === discussionFilterStatus;
      return matchesQ && matchesCategory && matchesStatus;
    });
    return [...filtered].sort((a: any, b: any) => {
      if (discussionSort === "replies") return Number(b.replies || 0) - Number(a.replies || 0);
      if (discussionSort === "topic") return String(a.topic || "").localeCompare(String(b.topic || ""));
      const at = new Date(a.lastActivityAt || 0).getTime();
      const bt = new Date(b.lastActivityAt || 0).getTime();
      return bt - at;
    });
  }, [discussions, discussionFilterCategory, discussionFilterStatus, discussionQuery, discussionSort]);

  const visibleProposals = useMemo(() => {
    const q = proposalQuery.trim().toLowerCase();
    const filtered = proposals.filter((item: any) => {
      const matchesQ = !q || String(item.title || "").toLowerCase().includes(q) || String(item.id || "").toLowerCase().includes(q);
      const matchesStage = proposalFilterStage === "All" || (item.stage || item.status) === proposalFilterStage;
      const matchesCategory = proposalFilterCategory === "All" || item.category === proposalFilterCategory;
      return matchesQ && matchesStage && matchesCategory;
    });
    return [...filtered].sort((a: any, b: any) => {
      if (proposalSort === "recent") {
        const at = new Date(a.createdAt || 0).getTime();
        const bt = new Date(b.createdAt || 0).getTime();
        return bt - at;
      }
      if (proposalSort === "forVotes") return Number(b.votesFor || 0) - Number(a.votesFor || 0);
      return Number(b.votesFor || 0) + Number(b.votesAgainst || 0) - (Number(a.votesFor || 0) + Number(a.votesAgainst || 0));
    });
  }, [proposalCategories, proposalFilterCategory, proposalFilterStage, proposalQuery, proposalSort, proposals]);

  const referendumTopics = useMemo(() => {
    const values = referendums.map((r: any) => r.topic).filter(Boolean);
    return ["All", ...Array.from(new Set(values))];
  }, [referendums]);

  const referendumStages = useMemo(() => {
    const values = referendums.map((r: any) => r.stage).filter(Boolean);
    return ["All", ...Array.from(new Set(values))];
  }, [referendums]);

  const visibleReferendums = useMemo(() => {
    const q = referendumQuery.trim().toLowerCase();
    const filtered = referendums.filter((item: any) => {
      const matchesQ =
        !q ||
        String(item.title || "").toLowerCase().includes(q) ||
        String(item.id || "").toLowerCase().includes(q);
      const matchesStage = referendumFilterStage === "All" || item.stage === referendumFilterStage;
      const matchesTopic = referendumFilterTopic === "All" || item.topic === referendumFilterTopic;
      return matchesQ && matchesStage && matchesTopic;
    });
    return [...filtered].sort((a: any, b: any) => {
      if (referendumSort === "recent") {
        return String(a.id || "").localeCompare(String(b.id || ""));
      }
      if (referendumSort === "forVotes") return Number(b.votesFor || 0) - Number(a.votesFor || 0);
      return Number(b.votesFor || 0) + Number(b.votesAgainst || 0) - (Number(a.votesFor || 0) + Number(a.votesAgainst || 0));
    });
  }, [referendumFilterStage, referendumFilterTopic, referendumQuery, referendumSort, referendums]);

  const delegatePageSize = 6;

  const assemblyChamber = chamberForModule(activeModule);
  const sidebarModules = useMemo(() => sidebarModulesForChamber(assemblyChamber), [assemblyChamber]);

  const sidebarCreateItems = useMemo((): SidebarCreateEntry[] => {
    if (assemblyChamber === "forum") {
      return [{ label: "Start discussion", href: "/new?type=discussion" }];
    }
    if (assemblyChamber === "house") {
      return [
        { label: "Proposal vote", href: "/new?type=proposal-vote" },
        { label: "Become delegate", href: "/new?type=delegate" },
        { label: "Referendum vote", href: "/new?type=referendum" },
      ];
    }
    return [
      { label: "File dispute", href: "/new?type=dispute" },
      { label: "Resolution desk", onClick: () => setActiveModule("Resolutions") },
      { label: "Arbitrators", onClick: () => setActiveModule("Arbitrators") },
    ];
  }, [assemblyChamber]);
  const visibleDelegates = useMemo(() => {
    const q = delegateSearch.trim().toLowerCase();
    const filtered = delegates.filter((item: any) => {
      const matchesCountry = item.country === selectedDelegateCountry;
      const matchesQ =
        !q ||
        String(item.id || "").toLowerCase().includes(q) ||
        String(item.country || "").toLowerCase().includes(q);
      const matchesEligibility =
        delegateEligibilityFilter === "All" || String(item.curatorEligible || "").toLowerCase() === delegateEligibilityFilter.toLowerCase();
      return matchesCountry && matchesQ && matchesEligibility;
    });
    const sorted = [...filtered].sort((a: any, b: any) => {
      if (delegateSort === "stake_asc") return Number(a.stake || 0) - Number(b.stake || 0);
      if (delegateSort === "rank_asc") return Number(a.rank || 0) - Number(b.rank || 0);
      if (delegateSort === "rank_desc") return Number(b.rank || 0) - Number(a.rank || 0);
      if (delegateSort === "id_asc") return String(a.id || "").localeCompare(String(b.id || ""));
      return Number(b.stake || 0) - Number(a.stake || 0);
    });
    return sorted;
  }, [delegateEligibilityFilter, delegateSearch, delegateSort, delegates, selectedDelegateCountry]);

  const delegatePageCount = Math.max(1, Math.ceil(visibleDelegates.length / delegatePageSize));
  const pagedDelegates = useMemo(() => {
    const start = (delegatePage - 1) * delegatePageSize;
    return visibleDelegates.slice(start, start + delegatePageSize);
  }, [delegatePage, visibleDelegates]);
  const selectedCountryDelegates = useMemo(
    () => delegates.filter((item: any) => item.country === selectedDelegateCountry),
    [delegates, selectedDelegateCountry],
  );
  const selectedCountryEligibleCount = useMemo(
    () => selectedCountryDelegates.filter((item: any) => item.curatorEligible === "Yes").length,
    [selectedCountryDelegates],
  );
  const selectedCountryStakeTotal = useMemo(
    () => selectedCountryDelegates.reduce((sum: number, item: any) => sum + Number(item.stake || 0), 0),
    [selectedCountryDelegates],
  );

  async function connectWallet() {
    try {
      if (walletChain === "dev") {
        const devAddress = `dev_${Math.random().toString(36).slice(2, 10)}`;
        setWalletAddress(devAddress);
        setWalletStatus("Developer wallet connected.");
        return;
      }
      if (walletChain === "evm") {
        const eth = getPreferredEvmProvider() || (window as any).ethereum;
        if (!eth?.request) return setWalletStatus("No EVM wallet found.");
        const accounts = await eth.request({ method: "eth_requestAccounts" });
        setWalletAddress(accounts?.[0] || "");
        return setWalletStatus("EVM wallet connected.");
      }
      const solana = (window as any).solana;
      if (!solana?.connect) return setWalletStatus("No Solana wallet found.");
      const result = await solana.connect();
      setWalletAddress(result?.publicKey?.toString() || "");
      setWalletStatus("Solana wallet connected.");
    } catch (err) {
      setWalletStatus(`Wallet connection failed: ${String(err)}`);
    }
  }

  function disconnectWallet() {
    setWalletAddress("");
    setWalletStatus("Wallet disconnected");
    clearWalletSession();
  }

  async function startDiscussion(e: FormEvent) {
    e.preventDefault();
    if (!walletAddress) {
      setDiscussionStatus("Connect wallet to start a discussion.");
      return;
    }
    if (!discussionTopic.trim()) {
      setDiscussionStatus("Enter a discussion topic.");
      return;
    }

    setCreatingDiscussion(true);
    setDiscussionStatus("Publishing discussion...");
    const optimistic = {
      id: `pending-${Date.now()}`,
      topic: discussionTopic.trim(),
      author: discussionAuthor.trim() || "delegate_user",
      category: discussionCategory,
      summary: "",
      replies: 0,
      lastActivityAt: new Date().toISOString(),
      lastActivity: "just now",
      status: "Active",
    };
    setDiscussions((prev) => [optimistic, ...prev]);

    try {
      const res = await fetch(`${API_BASE}/governance/discussions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: discussionTopic.trim(),
          author: discussionAuthor.trim() || "delegate_user",
          category: discussionCategory,
          tags: discussionTags,
          chain: walletChain === "dev" ? "evm" : walletChain,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        throw new Error(data?.error || "Request failed");
      }
      setDiscussions((prev) => [data, ...prev.filter((item) => item.id !== optimistic.id)]);
      setDiscussionStatus(`Discussion started: ${data.id}`);
      setDiscussionTopic("");
      setDiscussionTags("");
    } catch (err) {
      setDiscussions((prev) => prev.filter((item) => item.id !== optimistic.id));
      setDiscussionStatus(`Failed to start discussion: ${String(err)}`);
    } finally {
      setCreatingDiscussion(false);
    }
  }

  async function castVote(e: FormEvent) {
    e.preventDefault();
    if (!walletAddress) return setResult({ message: "Connect wallet first." });
    if (!proposalId) return setResult({ message: "Enter proposal ID first." });
    const power = Number(votingPower);
    const previous = proposals;
    setProposals((prev) =>
      prev.map((item) =>
        item.id === proposalId
          ? {
              ...item,
              votesFor: voteChoice === "For" ? item.votesFor + power : item.votesFor,
              votesAgainst: voteChoice === "Against" ? item.votesAgainst + power : item.votesAgainst,
            }
          : item,
      ),
    );
    setResult({ message: "Submitting vote..." });
    const res = await fetch(`${API_BASE}/governance/proposals/${proposalId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choice: voteChoice, votingPower }),
    });
    const data = await res.json();
    if (!res.ok || data?.error) {
      setProposals(previous);
      setResult({ message: "Vote failed", ...data });
      return;
    }
    setProposals((prev) =>
      prev.map((item) =>
        item.id === proposalId
          ? { ...item, votesFor: data?.totals?.for ?? item.votesFor, votesAgainst: data?.totals?.against ?? item.votesAgainst }
          : item,
      ),
    );
    setResult({ message: "Vote submitted", ...data });
  }

  function saveResolution() {
    if (!walletAddress) return setResult({ message: "Connect wallet first." });
    if (!resolutionText.trim()) return;
    localStorage.setItem(`resolution:${proposalId || "draft"}`, resolutionText);
    setResult({ message: "Resolution saved." });
    fetch(`${API_BASE}/governance/resolutions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: resolutionText, decision: "Accepted" }),
    })
      .then((res) => res.json())
      .then((resolution) => setResolutions((prev) => [resolution, ...prev]));
    setResolutionText("");
  }

  function submitDispute() {
    if (!walletAddress) return setResult({ message: "Connect wallet first." });
    if (!disputeText.trim()) return;
    localStorage.setItem(`dispute:${proposalId || "draft"}`, disputeText);
    setResult({ message: "Dispute submitted." });
    fetch(`${API_BASE}/governance/disputes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketId: proposalId || "M-NA", reporter: "current_user", text: disputeText }),
    })
      .then((res) => res.json())
      .then((dispute) => setDisputes((prev) => [dispute, ...prev]));
    setDisputeText("");
  }

  function becomeDelegate(e: FormEvent) {
    e.preventDefault();
    if (!walletAddress) {
      setDelegateFlowResult("Connect wallet first.");
      return;
    }
    const stake = Number(delegateStakeInput);
    if (!delegateIdInput.trim()) {
      setDelegateFlowResult("Delegate onboarding failed: delegate id is required.");
      return;
    }
    fetch(`${API_BASE}/governance/delegates/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: delegateIdInput.trim(), country: delegateCountryInput, stake }),
    })
      .then((res) => res.json())
      .then((nextDelegate) => {
        setDelegates((prev) => [nextDelegate, ...prev]);
        setSelectedDelegateCountry(nextDelegate.country);
        setDelegatePage(1);
        setCurrentDelegateId(nextDelegate.id);
        setCurrentDelegateCountry(nextDelegate.country);
        setCurrentDelegateStake(String(nextDelegate.stake));
        setCurrentDelegateRank(String(nextDelegate.rank));
        setDelegateFlowResult(
          `Delegate onboarded: ${nextDelegate.id} in ${nextDelegate.country} with rank ${nextDelegate.rank}.`,
        );
      });
  }

  function improveStakeAndRank() {
    fetch(`${API_BASE}/governance/delegates/${currentDelegateId}/stake`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 10000 }),
    })
      .then((res) => res.json())
      .then((updated) => {
        setCurrentDelegateRank(String(updated.rank));
        setCurrentDelegateStake(String(updated.stake));
        setDelegates((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
        setDelegatePage(1);
        setDelegateFlowResult(`Stake increased. Delegate rank is now ${updated.rank}.`);
      });
  }

  function requestCuratorPrivilege() {
    fetch(`${API_BASE}/governance/delegates/${currentDelegateId}/curator-privilege`, {
      method: "POST",
    })
      .then((res) => res.json())
      .then((resultPayload) => {
        if (!resultPayload.granted) {
          if (resultPayload.reason === "rank_outside_top_25") {
            setDelegateFlowResult(`Curator privilege denied: rank is outside top 25 for ${currentDelegateCountry}.`);
            return;
          }
          if (resultPayload.reason === "country_market_cap_reached") {
            setDelegateFlowResult(`Curator privilege pending: ${currentDelegateCountry} has reached 25/25 active markets.`);
            return;
          }
        }
        if (resultPayload.delegate) {
          setDelegates((prev) => prev.map((d) => (d.id === resultPayload.delegate.id ? resultPayload.delegate : d)));
          setDelegatePage(1);
        }
        setDelegateFlowResult(`Curator privilege granted for ${currentDelegateId}.`);
      });
  }

  useEffect(() => {
    setDelegatePage(1);
  }, [selectedDelegateCountry, delegateEligibilityFilter, delegateSearch, delegateSort]);

  useEffect(() => {
    if (delegatePage > delegatePageCount) setDelegatePage(delegatePageCount);
  }, [delegatePage, delegatePageCount]);
  useEffect(() => {
    setDelegateMapZoom(2.05);
  }, [selectedDelegateCountry]);

  return (
    <main className="page" style={pageStyle}>
      {menuOpen ? (
        <button type="button" className="menuBackdrop" aria-label="Close app switcher" onClick={() => setMenuOpen(false)} />
      ) : null}
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label={activeApp.label}>
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">{activeApp.label.replace(/^EDX\s+/i, "")}</span>
            </div>
          </BrandGeoCluster>
        </div>
        <nav className="topbarCenterNav" aria-label="Assembly navigation">
          <button
            type="button"
            className={`assemblyHeaderNavItem${assemblyChamber === "forum" ? " assemblyHeaderNavItemActive" : ""}`}
            onClick={() => setActiveModule("Discussions")}
          >
            Forum
          </button>
          <button
            type="button"
            className={`assemblyHeaderNavItem${assemblyChamber === "house" ? " assemblyHeaderNavItemActive" : ""}`}
            onClick={() =>
              setActiveModule((prev) =>
                prev === "Delegates" || prev === "Proposals" || prev === "Referendums" ? prev : "Proposals",
              )}
          >
            Counsel
          </button>
          <button
            type="button"
            className={`assemblyHeaderNavItem${assemblyChamber === "tribunal" ? " assemblyHeaderNavItemActive" : ""}`}
            onClick={() =>
              setActiveModule((prev) =>
                prev === "Resolutions" || prev === "Disputes" || prev === "Arbitrators" ? prev : "Resolutions",
              )}
          >
            Tribunal
          </button>
        </nav>
        <div className="topbarRight">
          <div className="menuWrap">
            <button type="button" className="menuButton" onClick={() => setMenuOpen((v) => !v)} aria-label="Open app launcher">
              <FiGrid size={18} aria-hidden="true" />
            </button>
            {menuOpen ? (
              <AppLauncherMenu items={NAV_ITEMS} activeKey={activeApp.key} onItemClick={() => setMenuOpen(false)} />
            ) : null}
          </div>
          {!isMobile ? <HeaderSearchBar placeholder="Search" /> : null}
          <HeaderNotifications />
          {!isMobile ? <HowItWorksTrigger /> : null}
          {!isMobile ? (
            <WalletControl
              walletAddress={walletAddress}
              walletStatus={walletStatus}
              walletChain={walletChain}
              setWalletChain={setWalletChain}
              connectWallet={connectWallet}
              disconnectWallet={disconnectWallet}
            />
          ) : null}
          <ProfileAvatarLink />
        </div>
      </header>
      {isMobile ? (
        <div className="mobileSearchBarStrip" aria-label="Search bar">
          <div className="mobileSearchBarStripInner">
            <HeaderSearchBar placeholder="Search" />
            <HowItWorksTrigger />
          </div>
        </div>
      ) : null}
      <section className="workspaceShell" style={shellStyle}>
        <aside ref={railSeam.asideRef} className={`workspaceSidebar${sidebarCollapsed && !isMobile ? " workspaceSidebarCollapsed" : ""}`}>
          {isMobile ? (
            <div className="sidebarRailToggle" style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
              <SidebarRailCollapseButton sidebarCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
            </div>
          ) : railSeam.seam ? (
            <SidebarRailCollapsePortal seam={railSeam.seam}>
              <SidebarRailCollapseButton sidebarCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
            </SidebarRailCollapsePortal>
          ) : null}

          <div className="sidebarStack">
            <SidebarCreateAction sidebarCollapsed={sidebarCollapsed && !isMobile} items={sidebarCreateItems} />
            {sidebarModules.map((moduleName) => {
              const navLabel = sidebarLabelForModule(moduleName);
              const iconShape =
                moduleName === "Discussions"
                  ? "discussions"
                  : moduleName === "Proposals"
                    ? "proposals"
                    : moduleName === "Referendums"
                      ? "referendums"
                      : moduleName === "Disputes"
                        ? "disputes"
                        : moduleName === "Delegates"
                          ? "delegates"
                          : moduleName === "Arbitrators"
                            ? "arbitrators"
                            : "module";

              return (
                <button
                  key={moduleName}
                  className={activeModule === moduleName ? "tab tabActive" : "tab"}
                  onClick={() => setActiveModule(moduleName)}
                  type="button"
                  title={navLabel}
                  data-sidebar-tip={navLabel}
                  style={{ padding: "6px 8px" }}
                >
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: sidebarCollapsed ? "center" : "flex-start",
                      gap: 8,
                      width: "100%",
                    }}
                  >
                    <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                      <WireIcon shape={iconShape as any} />
                    </span>
                    <span className="sidebarNavLabel">{navLabel}</span>
                  </span>
                </button>
              );
            })}
            {isMobile ? (
              <div className="mobileBottomNavItem mobileBottomWalletItem">
                <WalletControl
                  walletAddress={walletAddress}
                  walletStatus={walletStatus}
                  walletChain={walletChain}
                  setWalletChain={setWalletChain}
                  connectWallet={connectWallet}
                  disconnectWallet={disconnectWallet}
                  compact
                />
                <span className="sidebarNavLabel">Wallet</span>
              </div>
            ) : null}
          </div>
        </aside>
        <div ref={railSeam.centerRef} className="workspaceCenter">
      {activeModule === "Discussions" ? (
        <section className="panel">
          <h2 className="sectionTitle"><WireIcon shape="discussions" /> Discussions</h2>
          <div className="panelSubtle">
            <p className="status" style={{ margin: 0 }}>Creation flow moved to dedicated pages.</p>
            <div className="actions" style={{ marginTop: 8 }}>
              <Link href="/new?type=discussion" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>Create New Discussion</Link>
            </div>
          </div>
          <div className="grid" style={{ marginTop: 10 }}>
            <input value={discussionQuery} onChange={(e) => setDiscussionQuery(e.target.value)} placeholder="Filter by topic, summary, author..." />
            <select value={discussionFilterCategory} onChange={(e) => setDiscussionFilterCategory(e.target.value)}>
              {discussionCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select value={discussionFilterStatus} onChange={(e) => setDiscussionFilterStatus(e.target.value)}>
              <option>All</option>
              <option>Active</option>
              <option>Review</option>
              <option>Closed</option>
            </select>
            <select value={discussionSort} onChange={(e) => setDiscussionSort(e.target.value)}>
              <option value="recent">Sort: Recent</option>
              <option value="replies">Sort: Replies</option>
              <option value="topic">Sort: Topic A-Z</option>
            </select>
          </div>
          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr><th>Topic</th><th>Category</th><th>Author</th><th>Replies</th><th>Last Activity</th><th>Status</th><th>View</th></tr>
              </thead>
              <tbody>
                {visibleDiscussions.map((item: any) => (
                  <tr key={item.id}>
                    <td>
                      <div>{item.topic}</div>
                      {item.summary ? <small className="status">{item.summary}</small> : null}
                    </td>
                    <td>{item.category || "General"}</td>
                    <td>{item.author}</td>
                    <td>{item.replies}</td>
                    <td>{item.lastActivity}</td>
                    <td>{item.status}</td>
                    <td><Link href={`/discussions/${item.id}`} className="menuItem" style={{ width: "auto", padding: "4px 8px" }}>Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeModule === "Proposals" ? (
        <section className="panel">
        <h2 className="sectionTitle"><WireIcon shape="proposals" /> Voting Console</h2>
        <div className="panelSubtle">
          <p className="status" style={{ margin: 0 }}>Voting flow moved to dedicated pages.</p>
          <div className="actions" style={{ marginTop: 8 }}>
            <Link href="/new?type=proposal-vote" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>Create New Proposal Vote</Link>
          </div>
        </div>
        <div className="grid" style={{ marginTop: 10 }}>
          <input value={proposalQuery} onChange={(e) => setProposalQuery(e.target.value)} placeholder="Filter by id or title..." />
          <select value={proposalFilterCategory} onChange={(e) => setProposalFilterCategory(e.target.value)}>
            {proposalCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select value={proposalFilterStage} onChange={(e) => setProposalFilterStage(e.target.value)}>
            {proposalStages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select value={proposalSort} onChange={(e) => setProposalSort(e.target.value)}>
            <option value="votes">Sort: Total Votes</option>
            <option value="forVotes">Sort: For Votes</option>
            <option value="recent">Sort: Recent</option>
          </select>
        </div>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr><th>Proposal</th><th>Category</th><th>Stage</th><th>For</th><th>Against</th><th>ETA</th><th>View</th></tr>
            </thead>
            <tbody>
              {visibleProposals.map((item: any) => (
                <tr key={item.id}>
                  <td>{item.id} · {item.title}</td>
                  <td>{item.category || "General"}</td>
                  <td>{item.stage}</td>
                  <td>{item.votesFor}</td>
                  <td>{item.votesAgainst}</td>
                  <td>{item.eta}</td>
                  <td><Link href={`/proposals/${item.id}`} className="menuItem" style={{ width: "auto", padding: "4px 8px" }}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      ) : null}

      {activeModule === "Referendums" ? (
        <section className="panel">
          <h2 className="sectionTitle">
            <WireIcon shape="referendums" /> Referendums
          </h2>
          <div className="panelSubtle">
            <p className="status" style={{ margin: 0 }}>
              Network-wide mandates and parameter votes.
            </p>
          </div>
          <div className="grid" style={{ marginTop: 10 }}>
            <input
              value={referendumQuery}
              onChange={(e) => setReferendumQuery(e.target.value)}
              placeholder="Filter by id or title..."
            />
            <select value={referendumFilterTopic} onChange={(e) => setReferendumFilterTopic(e.target.value)}>
              {referendumTopics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <select value={referendumFilterStage} onChange={(e) => setReferendumFilterStage(e.target.value)}>
              {referendumStages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select value={referendumSort} onChange={(e) => setReferendumSort(e.target.value)}>
              <option value="votes">Sort: Total Votes</option>
              <option value="forVotes">Sort: For Votes</option>
              <option value="recent">Sort: ID</option>
            </select>
          </div>
          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Referendum</th>
                  <th>Topic</th>
                  <th>Stage</th>
                  <th>For</th>
                  <th>Against</th>
                  <th>Quorum</th>
                  <th>Ends</th>
                </tr>
              </thead>
              <tbody>
                {visibleReferendums.map((item: any) => (
                  <tr key={item.id}>
                    <td>
                      {item.id} · {item.title}
                    </td>
                    <td>{item.topic}</td>
                    <td>{item.stage}</td>
                    <td>{item.votesFor}</td>
                    <td>{item.votesAgainst}</td>
                    <td>{item.quorumProgress}</td>
                    <td>{item.endsIn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeModule === "Resolutions" ? (
      <section className="panel">
        <h2 className="sectionTitle"><WireIcon shape="module" /> Resolution Desk</h2>
        <div>
          <label>
            Resolution Note
            <br />
            <textarea value={resolutionText} onChange={(e) => setResolutionText(e.target.value)} rows={4} />
          </label>
          <div className="actions">
            <button onClick={saveResolution} type="button">Save Resolution</button>
          </div>
        </div>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr><th>ID</th><th>Subject</th><th>Decision</th><th>Effective At</th></tr>
            </thead>
            <tbody>
              {resolutions.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.subject}</td>
                  <td>{item.decision}</td>
                  <td>{item.effectiveAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      ) : null}

      {activeModule === "Disputes" ? (
      <section className="panel">
        <h2 className="sectionTitle"><WireIcon shape="disputes" /> Dispute Desk</h2>
        <div className="panelSubtle">
          <p className="status" style={{ margin: 0 }}>Dispute submission moved to dedicated pages.</p>
          <div className="actions" style={{ marginTop: 8 }}>
            <Link href="/new?type=dispute" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>Create New Dispute</Link>
          </div>
        </div>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr><th>ID</th><th>Market</th><th>Reporter</th><th>Reason</th><th>Status</th></tr>
            </thead>
            <tbody>
              {disputes.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.marketId}</td>
                  <td>{item.reporter}</td>
                  <td>{item.reason}</td>
                  <td>{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      ) : null}

      {activeModule === "Arbitrators" ? (
        <section className="panel">
          <h2 className="sectionTitle">
            <WireIcon shape="arbitrators" /> Arbitrators
          </h2>
          <div className="panelSubtle">
            <p className="status" style={{ margin: 0 }}>
              Seated adjudicators assigned to tribunal dispute streams.
            </p>
          </div>
          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Jurisdiction</th>
                  <th>Cohort</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {arbitrators.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>{item.jurisdiction}</td>
                    <td>{item.cohort}</td>
                    <td>{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeModule === "Delegates" ? (
      <section className="panel delegatesPanel">
        <div className="delegatesHeader">
          <h2 className="sectionTitle delegatesTitle"><WireIcon shape="delegates" /> Delegates Registry & Governance Rules</h2>
          <div className="delegatesHeaderActions">
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="delegatesGuideBtn"
                aria-label="Open delegates governance guide"
                onClick={() => setShowDelegatesGuide((v) => !v)}
              >
                <FiInfo size={16} aria-hidden="true" />
                <span>Guide</span>
              </button>
              {showDelegatesGuide ? (
                <div className="delegatesGuidePopup" role="dialog" aria-label="Delegates governance guide">
                  <div className="delegatesGuidePopupHeader">
                    <strong>Delegates Guide</strong>
                    <button
                      type="button"
                      className="delegatesGuideClose"
                      onClick={() => setShowDelegatesGuide(false)}
                      aria-label="Close delegates guide"
                    >
                      <FiX size={15} />
                    </button>
                  </div>
                  <ul className="delegatesGuideList">
                    <li><span className="policyTitle">Delegates & governance</span><span className="policyCopy">Only delegates participate in governance, voting, and curation workflows.</span></li>
                    <li><span className="policyTitle">Curator eligibility</span><span className="policyCopy">Per country, only the top 25 staked delegates qualify as curators with proposal and listing permissions.</span></li>
                    <li><span className="policyTitle">Active market cap</span><span className="policyCopy">Each country supports at most 25 active markets at any moment.</span></li>
                    <li><span className="policyTitle">Delegate pool</span><span className="policyCopy">Delegate registration is unlimited; curator rights stay rank-gated inside each country.</span></li>
                  </ul>
                </div>
              ) : null}
            </div>
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="delegatesGuideBtn"
                aria-label="Open curator privileges"
                onClick={() => setShowPrivilegesPopup((v) => !v)}
              >
                <FiAward size={16} aria-hidden="true" />
                <span>Privileges</span>
              </button>
              {showPrivilegesPopup ? (
                <div className="delegatesGuidePopup" role="dialog" aria-label="Curator privileges popup">
                  <div className="delegatesGuidePopupHeader">
                    <strong>Flow 2: Curator Privilege Path</strong>
                    <button
                      type="button"
                      className="delegatesGuideClose"
                      onClick={() => setShowPrivilegesPopup(false)}
                      aria-label="Close curator privileges"
                    >
                      <FiX size={15} />
                    </button>
                  </div>
                  <p className="inlineMeta">Delegate: {currentDelegateId}</p>
                  <p className="inlineMeta">Country: {currentDelegateCountry}</p>
                  <p className="inlineMeta">Stake: {currentDelegateStake}</p>
                  <p className="inlineMeta">Rank: {currentDelegateRank}</p>
                  <div className="actions">
                    <button type="button" onClick={improveStakeAndRank}>Increase Stake & Improve Rank</button>
                    <button type="button" onClick={requestCuratorPrivilege}>Request Curator Privilege</button>
                  </div>
                </div>
              ) : null}
            </div>
            <Link href="/new?type=delegate" className="menuItem delegatesPrimaryBtn" style={{ width: "auto", textDecoration: "none" }}>
              Become Delegate
            </Link>
          </div>
        </div>

        <div className="delegatesSummaryRow">
          <div className="delegatesSummaryCard">
            <span className="delegatesSummaryLabel">Selected Country</span>
            <span className="delegatesSummaryValue">{countryDisplay(selectedDelegateCountry)}</span>
          </div>
          <div className="delegatesSummaryCard">
            <span className="delegatesSummaryLabel">Total Delegates</span>
            <span className="delegatesSummaryValue">{selectedCountryDelegates.length}</span>
          </div>
          <div className="delegatesSummaryCard">
            <span className="delegatesSummaryLabel">Curator Eligible</span>
            <span className="delegatesSummaryValue">{selectedCountryEligibleCount}</span>
          </div>
          <div className="delegatesSummaryCard">
            <span className="delegatesSummaryLabel">Total Stake</span>
            <span className="delegatesSummaryValue">{selectedCountryStakeTotal.toLocaleString()}</span>
          </div>
        </div>

        <div className="delegatesTopGrid">
          <div className="panelInset">
            <h3 className="sectionTitle">Country Map</h3>
            <div className="delegatesMapShell">
              <div className="delegatesMapControls">
                <button type="button" onClick={() => setDelegateMapZoom((z) => Math.min(5, z + 0.35))} aria-label="Zoom in map">+</button>
                <button type="button" onClick={() => setDelegateMapZoom((z) => Math.max(1, z - 0.35))} aria-label="Zoom out map">-</button>
                <button type="button" onClick={() => setDelegateMapZoom(1.55)} aria-label="Reset map zoom">Reset</button>
                <span className="status delegatesMapZoomMeta">Zoom {delegateMapZoom.toFixed(2)}x</span>
              </div>
              <div className="delegatesMapViewport">
                <ComposableMap projection="geoEqualEarth" style={{ width: "max(100%, 980px)", height: "min(62vh, 560px)" }}>
                  <ZoomableGroup
                    center={DELEGATE_COUNTRY_POINTS[selectedDelegateCountry]?.coordinates || [0, 15]}
                    zoom={delegateMapZoom}
                    minZoom={1}
                    maxZoom={5}
                  >
                    <Geographies geography={WORLD_GEO_URL}>
                      {({ geographies }) =>
                        geographies.map((geo) => {
                          const code3 = String((geo.properties as any)?.ISO_A3 || "");
                          const mapped = Object.entries(DELEGATE_COUNTRY_POINTS).find(([, value]) => value.iso3 === code3);
                          const code2 = mapped?.[0];
                          const selected = Boolean(code2 && selectedDelegateCountry === code2);
                          const interactive = Boolean(code2);
                          return (
                            <Geography
                              key={geo.rsmKey}
                              geography={geo}
                              onClick={() => {
                                if (code2) setSelectedDelegateCountry(code2);
                              }}
                              style={{
                                default: {
                                  fill: selected ? "#6f6f6f" : interactive ? "#c9c9c9" : "#e8e8e8",
                                  stroke: "#bdbdbd",
                                  strokeWidth: 0.45,
                                  outline: "none",
                                  cursor: interactive ? "pointer" : "default",
                                },
                                hover: {
                                  fill: interactive ? "#9a9a9a" : "#e8e8e8",
                                  stroke: "#bdbdbd",
                                  strokeWidth: 0.45,
                                  outline: "none",
                                  cursor: interactive ? "pointer" : "default",
                                },
                                pressed: {
                                  fill: selected ? "#595959" : "#8f8f8f",
                                  stroke: "#bdbdbd",
                                  strokeWidth: 0.45,
                                  outline: "none",
                                },
                              }}
                            />
                          );
                        })
                      }
                    </Geographies>
                    {(Object.entries(DELEGATE_COUNTRY_POINTS) as Array<[string, { name: string; iso3: string; coordinates: [number, number] }]>).map(([code, value]) => (
                      <Marker key={code} coordinates={value.coordinates}>
                        <circle
                          r={selectedDelegateCountry === code ? 6 : 4.5}
                          fill={selectedDelegateCountry === code ? "#202020" : "#4f4f4f"}
                          stroke="#fff"
                          strokeWidth={1}
                          style={{ cursor: "pointer" }}
                          onClick={() => setSelectedDelegateCountry(code)}
                        />
                        <text
                          textAnchor="middle"
                          y={-11}
                          style={{ fontSize: "9px", fill: "#333", fontWeight: 700, pointerEvents: "none" }}
                        >
                          {countryFlag(code)}
                        </text>
                      </Marker>
                    ))}
                  </ZoomableGroup>
                </ComposableMap>
              </div>
            </div>
            <div className="actions delegatesCountryChips">
              {(["IN", "US", "FR", "SG"] as const).map((countryCode) => (
                <button
                  key={countryCode}
                  type="button"
                  onClick={() => setSelectedDelegateCountry(countryCode)}
                  className={selectedDelegateCountry === countryCode ? "tab tabActive" : "tab"}
                >
                  {countryFlag(countryCode)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="delegatesFiltersBar">
          <input value={delegateSearch} onChange={(e) => setDelegateSearch(e.target.value)} placeholder="Search delegate ID..." />
          <select value={delegateEligibilityFilter} onChange={(e) => setDelegateEligibilityFilter(e.target.value)}>
            <option>All</option>
            <option>Yes</option>
            <option>No</option>
          </select>
          <select value={delegateSort} onChange={(e) => setDelegateSort(e.target.value)}>
            <option value="stake_desc">Sort: Stake high-low</option>
            <option value="stake_asc">Sort: Stake low-high</option>
            <option value="rank_asc">Sort: Rank high priority</option>
            <option value="rank_desc">Sort: Rank low priority</option>
            <option value="id_asc">Sort: ID A-Z</option>
          </select>
          <div className="status delegatesFiltersMeta">
            Country: {countryDisplay(selectedDelegateCountry)} | Total delegates: {visibleDelegates.length}
          </div>
        </div>
        {delegateFlowResult ? <div className="resultCard"><p>{delegateFlowResult}</p></div> : null}
        <p className="status" style={{ marginTop: 12 }}>
          Select a country on the map to view delegates in the side list.
        </p>
      </section>
      ) : null}
      {result ? (
        <section className="panel resultCard">
          <h3 className="sectionTitle">Interaction Result</h3>
          <div className="resultGrid">
            <p>Message: {result.message || "-"}</p>
            <p>Proposal: {result.proposalId || proposalId || "-"}</p>
            <p>Accepted: {result.accepted !== undefined ? String(result.accepted) : "-"}</p>
            <p>For: {result.totals?.for ?? "-"}</p>
            <p>Against: {result.totals?.against ?? "-"}</p>
          </div>
        </section>
      ) : null}
        </div>
        <aside className="workspaceRail panel">
          {activeModule === "Delegates" ? (
            <>
              <h2 className="sectionTitle"><WireIcon shape="delegates" /> Delegates List ({countryDisplay(selectedDelegateCountry)})</h2>
              {pagedDelegates.length ? (
                <ul className="feedList delegatesListCards">
                  {pagedDelegates.map((item: any) => (
                    <li key={item.id} className="delegatesListCard">
                      <div className="delegatesListCardHead">
                        <div className="delegatesListAvatar" aria-hidden="true">
                          {item.id.slice(4, 6).toUpperCase() || "DE"}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <p className="feedSource delegatesListPrimary" style={{ margin: 0 }}>{item.id}</p>
                          <p className="status delegatesListSecondary" style={{ margin: 0 }}>
                            {countryDisplay(item.country)} · Rank {item.rank} · Stake {Number(item.stake || 0).toLocaleString()}
                          </p>
                          <div className="delegatesListTagsCompact">
                            <span className="delegatesMiniBadge">{item.curatorEligible === "Yes" ? "Curator Eligible" : "Delegate"}</span>
                            <span className="delegatesMiniBadge">Markets {item.activeMarkets}/25</span>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="status">No delegates found for selected filters.</p>
              )}
              <div className="actions delegatesPagination">
                <button type="button" onClick={() => setDelegatePage((p) => Math.max(1, p - 1))} disabled={delegatePage <= 1}>Previous</button>
                <span className="status delegatesPaginationMeta">Page {delegatePage} / {delegatePageCount}</span>
                <button type="button" onClick={() => setDelegatePage((p) => Math.min(delegatePageCount, p + 1))} disabled={delegatePage >= delegatePageCount}>Next</button>
              </div>
              <h2 className="sectionTitle sidebarTitle">Active Module</h2>
              <p className="status">{activeModule}</p>
            </>
          ) : (
            <>
              <h2 className="sectionTitle"><WireIcon shape="feed" /> Live Activity Feed</h2>
              <ul className="feedList">
                {activityFeed.map((line, idx) => {
                  const split = line.indexOf(": ");
                  const sourceRaw = split > 0 ? line.slice(0, split) : "Feed";
                  const message = split > 0 ? line.slice(split + 2) : line;
                  const source = sourceRaw.replace(/_/g, " ");
                  return (
                    <li key={`${line}-${idx}`}>
                      <span className="feedSource">{source}</span>
                      <p className="feedMessage">{message}</p>
                    </li>
                  );
                })}
              </ul>
              <h2 className="sectionTitle sidebarTitle">Active Module</h2>
              <p className="status">{activeModule}</p>
            </>
          )}
        </aside>
      </section>
    </main>
  );
}
