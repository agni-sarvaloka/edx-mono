import {
  createPublicClient,
  createWalletClient,
  custom,
  defineChain,
  encodePacked,
  http,
  keccak256,
  type Address,
  type EIP1193Provider,
  type Hex,
} from "viem";

export const marketFactoryAbi = [
  {
    type: "function",
    name: "deployMarket",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "bytes32" }],
    outputs: [],
  },
] as const;

/** Must match how the UI commits the id (Solidity-style packed keccak). */
export function deriveMarketId(params: {
  title: string;
  country: string;
  delegateId: string;
  creator: Address;
  salt: bigint;
}): Hex {
  const delegateKey = params.delegateId?.trim() || "ugc";
  return keccak256(
    encodePacked(
      ["string", "string", "string", "address", "uint256"],
      [params.title, params.country, delegateKey, params.creator, params.salt],
    ),
  );
}

function chainFromId(id: number, rpcUrl: string) {
  const name = id === 31337 ? "Foundry" : id === 1 ? "Ethereum" : `chain-${id}`;
  return defineChain({
    id,
    name,
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: { default: { http: [rpcUrl] } },
  });
}

export async function deployMarketViaWallet(opts: {
  ethereum: EIP1193Provider;
  factoryAddress: Address;
  marketId: Hex;
  rpcFallback: string;
}): Promise<Hex> {
  const chainIdHex = (await opts.ethereum.request({ method: "eth_chainId" })) as string;
  const id = Number.parseInt(chainIdHex, 16);
  const rpc =
    process.env.NEXT_PUBLIC_RPC_URL?.trim() ||
    (id === 31337 ? "http://127.0.0.1:8545" : opts.rpcFallback);
  const chain = chainFromId(id, rpc);
  const walletClient = createWalletClient({ chain, transport: custom(opts.ethereum) });
  const accounts = await walletClient.getAddresses();
  const account = accounts[0];
  if (!account) throw new Error("No EVM account returned from wallet.");

  const publicClient = createPublicClient({ chain, transport: http(rpc) });

  const hash = await walletClient.writeContract({
    account,
    address: opts.factoryAddress,
    abi: marketFactoryAbi,
    functionName: "deployMarket",
    args: [opts.marketId],
  });

  await publicClient.waitForTransactionReceipt({ hash });
  return hash;
}
