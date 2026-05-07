export class EdxClient {
  constructor(baseUrl = "http://localhost:4000") {
    this.baseUrl = baseUrl;
  }

  async createProposal(payload) {
    return this.#post("/markets/proposals", payload);
  }

  async castVote(proposalId, payload) {
    return this.#post(`/governance/proposals/${proposalId}/vote`, payload);
  }

  async submitReporterContent(payload) {
    return this.#post("/reporters/content", payload);
  }

  async getTreasuryDistribution(epochId) {
    const res = await fetch(`${this.baseUrl}/treasury/epochs/${epochId}/distribution`);
    return res.json();
  }

  async #post(path, body) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.json();
  }
}
