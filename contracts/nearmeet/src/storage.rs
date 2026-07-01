use near_sdk::borsh::{BorshDeserialize, BorshSerialize};
use near_sdk::BorshStorageKey;

#[derive(BorshSerialize, BorshStorageKey)]
#[borsh(crate = "near_sdk::borsh")]
pub enum StorageKey {
    Meetings,
    CodeIndex,
    OwnerIndex,
    OwnerMeetings,
    AttendanceRecords,
    AttendanceCounts,
    OwnershipHistory,
    Verifications,
    HostNonces,
}
