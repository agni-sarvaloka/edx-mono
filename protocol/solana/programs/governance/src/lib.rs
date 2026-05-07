#![allow(unexpected_cfgs)]
use anchor_lang::prelude::*;

declare_id!("Gov111111111111111111111111111111111111111");

#[program]
pub mod governance {
    use super::*;

    pub fn create_proposal(ctx: Context<CreateProposal>, proposal_id: u64) -> Result<()> {
        emit!(LifecycleEvent {
            chain: "solana".to_string(),
            module: "governance".to_string(),
            action: "proposal_created".to_string(),
            entity_id: proposal_id.to_string(),
        });
        ctx.accounts.proposal.proposal_id = proposal_id;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct CreateProposal<'info> {
    #[account(init, payer = signer, space = 8 + 8)]
    pub proposal: Account<'info, ProposalAccount>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct ProposalAccount {
    pub proposal_id: u64,
}

#[event]
pub struct LifecycleEvent {
    pub chain: String,
    pub module: String,
    pub action: String,
    pub entity_id: String,
}
