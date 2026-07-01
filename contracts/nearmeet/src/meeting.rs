use near_sdk::collections::{LookupMap, UnorderedMap, Vector};
use near_sdk::{env, AccountId};

use crate::errors::{panic_err, ContractError};
use crate::events::{
    emit_json, MeetingArchivedEvent, MeetingCreatedEvent, MeetingEndedEvent, MeetingStartedEvent,
    MeetingUpdatedEvent,
};
use crate::storage::StorageKey;
use crate::types::{
    CreateMeetingInput, MeetingRecord, MeetingStatus, UpdateMeetingInput, VerificationKind,
    VerificationRecord,
};
use crate::utils::{assert_hash, assert_meeting_id};

pub struct MeetingStore {
    pub meetings: LookupMap<String, MeetingRecord>,
    pub code_index: LookupMap<String, String>,
    pub owner_index: LookupMap<AccountId, Vector<String>>,
    pub meeting_count: u64,
    pub verifications: LookupMap<String, Vector<VerificationRecord>>,
}

impl MeetingStore {
    pub fn new() -> Self {
        Self {
            meetings: LookupMap::new(StorageKey::Meetings),
            code_index: LookupMap::new(StorageKey::CodeIndex),
            owner_index: LookupMap::new(StorageKey::OwnerIndex),
            meeting_count: 0,
            verifications: LookupMap::new(StorageKey::Verifications),
        }
    }

    pub fn create(&mut self, caller: &AccountId, input: CreateMeetingInput) -> MeetingRecord {
        assert_meeting_id(&input.meeting_id);
        assert_hash(&input.metadata_hash);
        if self.meetings.contains_key(&input.meeting_id) {
            panic_err(ContractError::MeetingAlreadyExists);
        }
        if self.code_index.contains_key(&input.meeting_code) {
            panic_err(ContractError::MeetingAlreadyExists);
        }

        let now = env::block_timestamp();
        let record = MeetingRecord {
            meeting_id: input.meeting_id.clone(),
            meeting_code: input.meeting_code.clone(),
            owner_wallet: caller.clone(),
            workspace: input.workspace,
            created_at: now,
            scheduled_at: input.scheduled_at,
            ended_at: None,
            visibility: input.visibility,
            status: MeetingStatus::Scheduled,
            metadata_hash: input.metadata_hash.clone(),
            version: 1,
            host_verified_at: Some(now),
            host_verification_hash: Some(input.metadata_hash.clone()),
        };

        self.meetings.insert(&input.meeting_id, &record);
        self.code_index
            .insert(&input.meeting_code, &input.meeting_id);

        let mut ids = self
            .owner_index
            .get(caller)
            .unwrap_or_else(|| Vector::new(StorageKey::OwnerMeetings));
        ids.push(&input.meeting_id);
        self.owner_index.insert(caller, &ids);

        self.meeting_count += 1;

        self.push_verification(
            &input.meeting_id,
            VerificationKind::MeetingCreated,
            input.metadata_hash.clone(),
        );

        emit_json(
            "MeetingCreated",
            &MeetingCreatedEvent {
                meeting_id: &input.meeting_id,
                meeting_code: &input.meeting_code,
                owner_wallet: caller,
                metadata_hash: &input.metadata_hash,
            },
        );

        record
    }

    pub fn update(&mut self, caller: &AccountId, input: UpdateMeetingInput) -> MeetingRecord {
        assert_meeting_id(&input.meeting_id);
        assert_hash(&input.metadata_hash);
        let mut meeting = self.get_mut(caller, &input.meeting_id);

        if meeting.status == MeetingStatus::Archived {
            panic_err(ContractError::AlreadyArchived);
        }

        meeting.metadata_hash = input.metadata_hash.clone();
        meeting.version += 1;
        if let Some(scheduled_at) = input.scheduled_at {
            meeting.scheduled_at = Some(scheduled_at);
        }
        if let Some(visibility) = input.visibility {
            meeting.visibility = visibility;
        }
        if let Some(status) = input.status {
            meeting.status = status;
        }

        let meeting_id = meeting.meeting_id.clone();
        let version = meeting.version;
        let metadata_hash = meeting.metadata_hash.clone();
        self.meetings.insert(&meeting_id, &meeting);

        emit_json(
            "MeetingUpdated",
            &MeetingUpdatedEvent {
                meeting_id: &meeting_id,
                version,
                metadata_hash: &metadata_hash,
            },
        );

        meeting
    }

    pub fn close(&mut self, caller: &AccountId, meeting_id: &str) -> MeetingRecord {
        let mut meeting = self.get_mut(caller, meeting_id);
        if meeting.status == MeetingStatus::Archived {
            panic_err(ContractError::AlreadyArchived);
        }
        let now = env::block_timestamp();
        meeting.status = MeetingStatus::Ended;
        meeting.ended_at = Some(now);
        let id = meeting.meeting_id.clone();
        self.meetings.insert(&id, &meeting);
        self.push_verification(&id, VerificationKind::MeetingEnded, meeting.metadata_hash.clone());
        emit_json(
            "MeetingEnded",
            &MeetingEndedEvent {
                meeting_id: &id,
                timestamp: now.into(),
            },
        );
        meeting
    }

    pub fn start(&mut self, caller: &AccountId, meeting_id: &str) -> MeetingRecord {
        let mut meeting = self.get_mut(caller, meeting_id);
        meeting.status = MeetingStatus::Active;
        let now = env::block_timestamp();
        let id = meeting.meeting_id.clone();
        self.meetings.insert(&id, &meeting);
        self.push_verification(&id, VerificationKind::MeetingStarted, meeting.metadata_hash.clone());
        emit_json(
            "MeetingStarted",
            &MeetingStartedEvent {
                meeting_id: &id,
                timestamp: now.into(),
            },
        );
        meeting
    }

    pub fn archive(&mut self, caller: &AccountId, meeting_id: &str) -> MeetingRecord {
        let mut meeting = self.get_mut(caller, meeting_id);
        if meeting.status == MeetingStatus::Archived {
            panic_err(ContractError::AlreadyArchived);
        }
        meeting.status = MeetingStatus::Archived;
        let id = meeting.meeting_id.clone();
        self.meetings.insert(&id, &meeting);
        emit_json(
            "MeetingArchived",
            &MeetingArchivedEvent { meeting_id: &id },
        );
        meeting
    }

    pub fn exists(&self, meeting_id: &str) -> bool {
        self.meetings.contains_key(meeting_id)
    }

    pub fn get(&self, meeting_id: &str) -> Option<MeetingRecord> {
        self.meetings.get(meeting_id)
    }

    pub fn get_by_code(&self, meeting_code: &str) -> Option<MeetingRecord> {
        self.code_index
            .get(meeting_code)
            .and_then(|id| self.meetings.get(&id))
    }

    pub fn get_by_owner(&self, owner: &AccountId) -> Vec<MeetingRecord> {
        self.owner_index
            .get(owner)
            .map(|ids| {
                ids.iter()
                    .filter_map(|id| self.meetings.get(&id))
                    .collect()
            })
            .unwrap_or_default()
    }

    pub fn count(&self) -> u64 {
        self.meeting_count
    }

    pub fn get_mut(&mut self, caller: &AccountId, meeting_id: &str) -> MeetingRecord {
        let meeting = self
            .meetings
            .get(meeting_id)
            .unwrap_or_else(|| panic_err(ContractError::MeetingNotFound));
        if &meeting.owner_wallet != caller {
            panic_err(ContractError::NotOwner);
        }
        meeting
    }

    pub fn set_owner(&mut self, meeting_id: &str, owner: AccountId) {
        if let Some(mut meeting) = self.meetings.get(meeting_id) {
            meeting.owner_wallet = owner;
            self.meetings.insert(meeting_id, &meeting);
        }
    }

    pub fn push_verification(
        &mut self,
        meeting_id: &str,
        kind: VerificationKind,
        verification_hash: String,
    ) {
        let mut list = self
            .verifications
            .get(meeting_id)
            .unwrap_or_else(|| Vector::new(StorageKey::Verifications));
        list.push(&VerificationRecord {
            kind,
            timestamp: env::block_timestamp(),
            verification_hash,
        });
        self.verifications.insert(meeting_id, &list);
    }

    pub fn get_verifications(&self, meeting_id: &str) -> Vec<VerificationRecord> {
        self.verifications
            .get(meeting_id)
            .map(|v| v.to_vec())
            .unwrap_or_default()
    }
}
