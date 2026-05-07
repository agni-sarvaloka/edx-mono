#![allow(unexpected_cfgs)]
use anchor_lang::prelude::*;

declare_id!("Rpt111111111111111111111111111111111111111");

#[program]
pub mod reporter_attribution {
    use super::*;

    pub fn publish_root(ctx: Context<PublishRoot>, epoch_id: u64, root: [u8; 32]) -> Result<()> {
        emit!(LifecycleEvent {
            chain: "solana".to_string(),
            module: "reporter_attribution".to_string(),
            action: "root_published".to_string(),
            entity_id: epoch_id.to_string(),
        });
        ctx.accounts.snapshot.epoch_id = epoch_id;
        ctx.accounts.snapshot.root = root;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct PublishRoot<'info> {
    #[account(init, payer = signer, space = 8 + 8 + 32)]
    pub snapshot: Account<'info, AttributionSnapshot>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct AttributionSnapshot {
    pub epoch_id: u64,
    pub root: [u8; 32],
}

#[event]
pub struct LifecycleEvent {
    pub chain: String,
    pub module: String,
    pub action: String,
    pub entity_id: String,
}
