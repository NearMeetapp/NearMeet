use near_sdk::borsh::{BorshDeserialize, BorshSerialize};
use near_sdk::serde::{Deserialize, Serialize};
use near_sdk::AccountId;

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug, PartialEq, Eq)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub enum MeetingStatus {
    Draft,
    Scheduled,
    Active,
    Ended,
    Cancelled,
    Archived,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug, PartialEq, Eq)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub enum Visibility {
    Public,
    Private,
    Workspace,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug, PartialEq, Eq)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub enum VerificationKind {
    MeetingCreated,
    MeetingStarted,
    MeetingEnded,
    AttendanceFinalized,
    RecordingAvailable,
    AiSummary,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug, PartialEq, Eq)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub enum AttendanceStatus {
    Joined,
    Left,
    Verified,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub struct MeetingRecord {
    pub meeting_id: String,
    pub meeting_code: String,
    pub owner_wallet: AccountId,
    pub workspace: Option<String>,
    pub created_at: u64,
    pub scheduled_at: Option<u64>,
    pub ended_at: Option<u64>,
    pub visibility: Visibility,
    pub status: MeetingStatus,
    pub metadata_hash: String,
    pub version: u32,
    pub host_verified_at: Option<u64>,
    pub host_verification_hash: Option<String>,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub struct AttendanceRecord {
    pub participant_wallet: AccountId,
    pub join_time: u64,
    pub leave_time: Option<u64>,
    pub duration_secs: u64,
    pub verification_status: AttendanceStatus,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub struct OwnershipRecord {
    pub from_wallet: Option<AccountId>,
    pub to_wallet: AccountId,
    pub transferred_at: u64,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub struct VerificationRecord {
    pub kind: VerificationKind,
    pub timestamp: u64,
    pub verification_hash: String,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub struct CreateMeetingInput {
    pub meeting_id: String,
    pub meeting_code: String,
    pub workspace: Option<String>,
    pub scheduled_at: Option<u64>,
    pub visibility: Visibility,
    pub metadata_hash: String,
}

#[derive(BorshSerialize, BorshDeserialize, Serialize, Deserialize, Clone, Debug)]
#[serde(crate = "near_sdk::serde")]
#[borsh(crate = "near_sdk::borsh")]
pub struct UpdateMeetingInput {
    pub meeting_id: String,
    pub metadata_hash: String,
    pub scheduled_at: Option<u64>,
    pub visibility: Option<Visibility>,
    pub status: Option<MeetingStatus>,
}
