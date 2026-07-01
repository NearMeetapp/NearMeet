use near_sdk::collections::{LookupMap, Vector};
use near_sdk::{env, AccountId};

use crate::errors::{panic_err, ContractError};
use crate::events::{emit_json, OwnershipTransferredEvent};
use crate::storage::StorageKey;
use crate::types::OwnershipRecord;

pub struct OwnershipStore {
    pub history: LookupMap<String, Vector<OwnershipRecord>>,
}

impl OwnershipStore {
    pub fn new() -> Self {
        Self {
            history: LookupMap::new(StorageKey::OwnershipHistory),
        }
    }

    pub fn verify_owner(&self, meeting_owner: &AccountId, wallet: &AccountId) -> bool {
        meeting_owner == wallet
    }

    pub fn transfer(
        &mut self,
        meeting_id: &str,
        from: &AccountId,
        to: AccountId,
    ) -> OwnershipRecord {
        if from == &to {
            panic_err(ContractError::InvalidInput);
        }
        let record = OwnershipRecord {
            from_wallet: Some(from.clone()),
            to_wallet: to.clone(),
            transferred_at: env::block_timestamp(),
        };

        let mut list = self
            .history
            .get(meeting_id)
            .unwrap_or_else(|| Vector::new(StorageKey::OwnershipHistory));
        list.push(&record);
        self.history.insert(meeting_id, &list);

        emit_json(
            "OwnershipTransferred",
            &OwnershipTransferredEvent {
                meeting_id,
                from_wallet: from,
                to_wallet: &to,
            },
        );

        record
    }

    pub fn history(&self, meeting_id: &str) -> Vec<OwnershipRecord> {
        self.history
            .get(meeting_id)
            .map(|v| v.to_vec())
            .unwrap_or_default()
    }
}
