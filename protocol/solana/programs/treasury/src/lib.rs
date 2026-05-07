#![allow(unexpected_cfgs)]
use anchor_lang::prelude::*;

declare_id!("Trs111111111111111111111111111111111111111");

#[program]
pub mod treasury {
    use super::*;

    pub fn record_epoch(ctx: Context<RecordEpoch>, epoch_id: u64, amount: u64) -> Result<()> {
        emit!(LifecycleEvent {
            chain: "solana".to_string(),
            module: "treasury".to_string(),
            action: "epoch_recorded".to_string(),
            entity_id: epoch_id.to_string(),
        });
        ctx.accounts.epoch.epoch_id = epoch_id;
        ctx.accounts.epoch.amount = amount;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct RecordEpoch<'info> {
    #[account(init, payer = signer, space = 8 + 8 + 8)]
    pub epoch: Account<'info, EpochAccount>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct EpochAccount {
    pub epoch_id: u64,
    pub amount: u64,
}

#[event]
pub struct LifecycleEvent {
    pub chain: String,
    pub module: String,
    pub action: String,
    pub entity_id: String,
}
