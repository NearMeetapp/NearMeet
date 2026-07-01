mod attendance;
mod errors;
mod events;
mod meeting;
mod ownership;
mod storage;
mod types;
mod utils;
mod verification;

use near_sdk::borsh::{self, BorshDeserialize, BorshSerialize};
use near_sdk::collections::LookupMap;
use near_sdk::json_types::U64;
use near_sdk::{env, near_bindgen, AccountId, PanicOnDefault};

use attendance::AttendanceStore;
use meeting::MeetingStore;
use ownership::OwnershipStore;
use storage::StorageKey;
use types::{
    AttendanceRecord, CreateMeetingInput, MeetingRecord, OwnershipRecord, UpdateMeetingInput,
    VerificationRecord,
};

#[near_bindgen]
#[derive(BorshDeserialize, BorshSerialize, PanicOnDefault)]
pub struct NearMeet {
    owner: AccountId,
    meetings: MeetingStore,
    attendance: AttendanceStore,
    ownership: OwnershipStore,
    /// Replay protection nonces per account
    used_nonces: LookupMap<AccountId, u64>,
}

#[near_bindgen]
impl NearMeet {
    #[init]
    pub fn new(owner: AccountId) -> Self {
        Self {
            owner,
            meetings: MeetingStore::new(),
            attendance: AttendanceStore::new(),
            ownership: OwnershipStore::new(),
            used_nonces: LookupMap::new(StorageKey::HostNonces),
        }
    }

    pub fn create_meeting(&mut self, input: CreateMeetingInput) -> MeetingRecord {
        let caller = env::predecessor_account_id();
        self.meetings.create(&caller, input)
    }

    pub fn update_meeting_metadata(&mut self, input: UpdateMeetingInput) -> MeetingRecord {
        let caller = env::predecessor_account_id();
        self.meetings.update(&caller, input)
    }

    pub fn close_meeting(&mut self, meeting_id: String) -> MeetingRecord {
        let caller = env::predecessor_account_id();
        self.meetings.close(&caller, &meeting_id)
    }

    pub fn start_meeting(&mut self, meeting_id: String) -> MeetingRecord {
        let caller = env::predecessor_account_id();
        self.meetings.start(&caller, &meeting_id)
    }

    pub fn archive_meeting(&mut self, meeting_id: String) -> MeetingRecord {
        let caller = env::predecessor_account_id();
        self.meetings.archive(&caller, &meeting_id)
    }

    pub fn meeting_exists(&self, meeting_id: String) -> bool {
        self.meetings.exists(&meeting_id)
    }

    pub fn get_meeting(&self, meeting_id: String) -> Option<MeetingRecord> {
        self.meetings.get(&meeting_id)
    }

    pub fn get_meeting_by_code(&self, meeting_code: String) -> Option<MeetingRecord> {
        self.meetings.get_by_code(&meeting_code)
    }

    pub fn get_meetings_by_owner(&self, owner_wallet: AccountId) -> Vec<MeetingRecord> {
        self.meetings.get_by_owner(&owner_wallet)
    }

    pub fn get_meeting_count(&self) -> U64 {
        self.meetings.count().into()
    }

    pub fn transfer_ownership(&mut self, meeting_id: String, new_owner: AccountId) -> OwnershipRecord {
        let caller = env::predecessor_account_id();
        let _ = self.meetings.get_mut(&caller, &meeting_id);
        let record = self.ownership.transfer(&meeting_id, &caller, new_owner.clone());
        self.meetings.set_owner(&meeting_id, new_owner);
        record
    }

    pub fn verify_owner(&self, meeting_id: String, wallet: AccountId) -> bool {
        self.meetings
            .get(&meeting_id)
            .map(|m| self.ownership.verify_owner(&m.owner_wallet, &wallet))
            .unwrap_or(false)
    }

    pub fn ownership_history(&self, meeting_id: String) -> Vec<OwnershipRecord> {
        self.ownership.history(&meeting_id)
    }

    pub fn join_meeting(&mut self, meeting_id: String) -> AttendanceRecord {
        let caller = env::predecessor_account_id();
        if !self.meetings.exists(&meeting_id) {
            env::panic_str("Meeting not found");
        }
        self.attendance.join(&meeting_id, &caller)
    }

    pub fn leave_meeting(&mut self, meeting_id: String) -> AttendanceRecord {
        let caller = env::predecessor_account_id();
        self.attendance.leave(&meeting_id, &caller)
    }

    pub fn verify_attendance(&mut self, meeting_id: String, participant: AccountId) -> AttendanceRecord {
        let caller = env::predecessor_account_id();
        let _ = self.meetings.get_mut(&caller, &meeting_id);
        self.attendance.verify(&meeting_id, &participant)
    }

    pub fn attendance_history(&self, meeting_id: String) -> Vec<AttendanceRecord> {
        self.attendance.history(&meeting_id)
    }

    pub fn attendance_count(&self, meeting_id: String) -> U64 {
        self.attendance.count(&meeting_id).into()
    }

    pub fn finalize_attendance(&mut self, meeting_id: String, verification_hash: String) -> VerificationRecord {
        let caller = env::predecessor_account_id();
        let _ = self.meetings.get_mut(&caller, &meeting_id);
        verification::finalize_attendance(&mut self.meetings, &meeting_id, verification_hash)
    }

    pub fn get_verifications(&self, meeting_id: String) -> Vec<VerificationRecord> {
        verification::list_verifications(&self.meetings, &meeting_id)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use near_sdk::test_utils::{accounts, VMContextBuilder};
    use near_sdk::testing_env;
    use types::Visibility;

    fn get_context(predecessor: AccountId) -> VMContextBuilder {
        let mut builder = VMContextBuilder::new();
        builder.predecessor_account_id(predecessor);
        builder
    }

    #[test]
    fn create_and_get_meeting() {
        let owner = accounts(1);
        let context = get_context(owner.clone());
        testing_env!(context.build());
        let mut contract = NearMeet::new(owner.clone());

        let input = CreateMeetingInput {
            meeting_id: "m1".into(),
            meeting_code: "CODE1".into(),
            workspace: None,
            scheduled_at: None,
            visibility: Visibility::Public,
            metadata_hash: "abc123".into(),
        };
        contract.create_meeting(input);
        assert!(contract.meeting_exists("m1".into()));
        let meeting = contract.get_meeting("m1".into()).unwrap();
        assert_eq!(meeting.owner_wallet, owner);
    }

    #[test]
    fn join_and_leave_attendance() {
        let owner = accounts(1);
        let participant = accounts(2);
        let context = get_context(owner.clone());
        testing_env!(context.build());
        let mut contract = NearMeet::new(owner.clone());

        contract.create_meeting(CreateMeetingInput {
            meeting_id: "m2".into(),
            meeting_code: "CODE2".into(),
            workspace: None,
            scheduled_at: None,
            visibility: Visibility::Public,
            metadata_hash: "hash".into(),
        });

        testing_env!(get_context(participant.clone()).build());
        contract.join_meeting("m2".into());
        let left = contract.leave_meeting("m2".into());
        assert!(left.leave_time.is_some());
    }

    #[test]
    fn transfer_ownership_updates_owner() {
        let owner = accounts(1);
        let new_owner = accounts(3);
        let context = get_context(owner.clone());
        testing_env!(context.build());
        let mut contract = NearMeet::new(owner.clone());

        contract.create_meeting(CreateMeetingInput {
            meeting_id: "m3".into(),
            meeting_code: "CODE3".into(),
            workspace: None,
            scheduled_at: None,
            visibility: Visibility::Public,
            metadata_hash: "hash".into(),
        });

        contract.transfer_ownership("m3".into(), new_owner.clone());
        assert!(contract.verify_owner("m3".into(), new_owner));
        assert!(!contract.verify_owner("m3".into(), owner));
    }
}
