const memoryIpfs = new Map<string, unknown>();

export async function pinDraftJsonToIpfs(draft: unknown): Promise<string> {
  const cid = `bafy${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  memoryIpfs.set(cid, draft);
  return cid;
}

export async function fetchDraftJsonFromIpfs<T = unknown>(cid: string): Promise<T | null> {
  return (memoryIpfs.get(cid) as T | undefined) || null;
}
