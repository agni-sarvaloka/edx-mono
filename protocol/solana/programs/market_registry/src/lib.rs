#![allow(unexpected_cfgs)]
use anchor_lang::prelude::*;

declare_id!("Mrk111111111111111111111111111111111111111");

#[program]
pub mod market_registry {
    use super::*;

    pub fn register_market(ctx: Context<RegisterMarket>, market_id: u64) -> Result<()> {
        emit!(LifecycleEvent {
            chain: "solana".to_string(),
            module: "market_registry".to_string(),
            action: "market_registered".to_string(),
            entity_id: market_id.to_string(),
        });
        ctx.accounts.market.market_id = market_id;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct RegisterMarket<'info> {
    #[account(init, payer = signer, space = 8 + 8)]
    pub market: Account<'info, MarketAccount>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct MarketAccount {
    pub market_id: u64,
}

#[event]
pub struct LifecycleEvent {
    pub chain: String,
    pub module: String,
    pub action: String,
    pub entity_id: String,
}
