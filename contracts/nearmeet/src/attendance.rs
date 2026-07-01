use near_sdk::collections::{LookupMap, UnorderedMap};
use near_sdk::{env, AccountId};

use crate::errors::{panic_err, ContractError};
use crate::events::{emit_json, AttendanceVerifiedEvent, ParticipantJoinedEvent, ParticipantLeftEvent};
use crate::storage::StorageKey;
use crate::types::{AttendanceRecord, AttendanceStatus, VerificationKind};
use crate::utils::calc_duration;

pub struct AttendanceStore {
    /// meeting_id -> participant_wallet -> record
    pub records: LookupMap<String, UnorderedMap<AccountId, AttendanceRecord>>,
    pub counts: LookupMap<String, u64>,
}

impl AttendanceStore {
    pub fn new() -> Self {
        Self {
            records: LookupMap::new(StorageKey::AttendanceRecords),
            counts: LookupMap::new(StorageKey::AttendanceCounts),
        }
    }

    fn map_mut(&mut self, meeting_id: &str) -> UnorderedMap<AccountId, AttendanceRecord> {
        self.records
            .get(meeting_id)
            .unwrap_or_else(|| UnorderedMap::new(StorageKey::AttendanceRecords))
    }

    pub fn join(&mut self, meeting_id: &str, participant: &AccountId) -> AttendanceRecord {
        let mut map = self.map_mut(meeting_id);
        if map.contains_key(participant) {
            if let Some(existing) = map.get(participant) {
                if existing.leave_time.is_none() {
                    return existing;
                }
            }
        }

        let now = env::block_timestamp();
        let record = AttendanceRecord {
            participant_wallet: participant.clone(),
            join_time: now,
            leave_time: None,
            duration_secs: 0,
            verification_status: AttendanceStatus::Joined,
        };
        map.insert(participant, &record);
        self.records.insert(meeting_id, &map);

        let count = self.counts.get(meeting_id).unwrap_or(0) + 1;
        self.counts.insert(meeting_id, &count);

        emit_json(
            "ParticipantJoined",
            &ParticipantJoinedEvent {
                meeting_id,
                participant_wallet: participant,
                join_time: now.into(),
            },
        );

        record
    }

    pub fn leave(&mut self, meeting_id: &str, participant: &AccountId) -> AttendanceRecord {
        let mut map = self.map_mut(meeting_id);
        let mut record = map
            .get(participant)
            .unwrap_or_else(|| panic_err(ContractError::AttendanceNotFound));

        let now = env::block_timestamp();
        record.leave_time = Some(now);
        record.duration_secs = calc_duration(record.join_time, now);
        record.verification_status = AttendanceStatus::Left;
        map.insert(participant, &record);
        self.records.insert(meeting_id, &map);

        emit_json(
            "ParticipantLeft",
            &ParticipantLeftEvent {
                meeting_id,
                participant_wallet: participant,
                leave_time: now.into(),
            },
        );

        record
    }

    pub fn verify(&mut self, meeting_id: &str, participant: &AccountId) -> AttendanceRecord {
        let mut map = self.map_mut(meeting_id);
        let mut record = map
            .get(participant)
            .unwrap_or_else(|| panic_err(ContractError::AttendanceNotFound));
        record.verification_status = AttendanceStatus::Verified;
        map.insert(participant, &record);
        self.records.insert(meeting_id, &map);

        emit_json(
            "AttendanceVerified",
            &AttendanceVerifiedEvent {
                meeting_id,
                participant_wallet: participant,
            },
        );

        record
    }

    pub fn get(&self, meeting_id: &str, participant: &AccountId) -> Option<AttendanceRecord> {
        self.records
            .get(meeting_id)
            .and_then(|m| m.get(participant))
    }

    pub fn history(&self, meeting_id: &str) -> Vec<AttendanceRecord> {
        self.records
            .get(meeting_id)
            .map(|m| m.values().collect())
            .unwrap_or_default()
    }

    pub fn count(&self, meeting_id: &str) -> u64 {
        self.counts.get(meeting_id).unwrap_or(0)
    }
}
