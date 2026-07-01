use near_sdk::json_types::U64;
use near_sdk::serde::Serialize;
use near_sdk::{env, AccountId};

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct MeetingCreatedEvent<'a> {
    pub meeting_id: &'a str,
    pub meeting_code: &'a str,
    pub owner_wallet: &'a AccountId,
    pub metadata_hash: &'a str,
}

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct MeetingUpdatedEvent<'a> {
    pub meeting_id: &'a str,
    pub version: u32,
    pub metadata_hash: &'a str,
}

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct MeetingStartedEvent<'a> {
    pub meeting_id: &'a str,
    pub timestamp: U64,
}

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct MeetingEndedEvent<'a> {
    pub meeting_id: &'a str,
    pub timestamp: U64,
}

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct OwnershipTransferredEvent<'a> {
    pub meeting_id: &'a str,
    pub from_wallet: &'a AccountId,
    pub to_wallet: &'a AccountId,
}

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct ParticipantJoinedEvent<'a> {
    pub meeting_id: &'a str,
    pub participant_wallet: &'a AccountId,
    pub join_time: U64,
}

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct ParticipantLeftEvent<'a> {
    pub meeting_id: &'a str,
    pub participant_wallet: &'a AccountId,
    pub leave_time: U64,
}

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct AttendanceVerifiedEvent<'a> {
    pub meeting_id: &'a str,
    pub participant_wallet: &'a AccountId,
}

#[derive(Serialize)]
#[serde(crate = "near_sdk::serde")]
pub struct MeetingArchivedEvent<'a> {
    pub meeting_id: &'a str,
}

pub fn emit_json<T: Serialize>(event: &str, data: &T) {
    env::log_str(&format!(
        "EVENT_JSON:{}:{}",
        event,
        near_sdk::serde_json::to_string(data).unwrap_or_default()
    ));
}
