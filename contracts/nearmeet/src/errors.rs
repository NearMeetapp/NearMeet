use near_sdk::serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(crate = "near_sdk::serde")]
pub enum ContractError {
    MeetingNotFound,
    MeetingAlreadyExists,
    Unauthorized,
    InvalidInput,
    NotOwner,
    AlreadyArchived,
    AttendanceNotFound,
    ReplayDetected,
    StorageError,
}

impl AsRef<str> for ContractError {
    fn as_ref(&self) -> &str {
        match self {
            ContractError::MeetingNotFound => "Meeting not found",
            ContractError::MeetingAlreadyExists => "Meeting already exists",
            ContractError::Unauthorized => "Unauthorized",
            ContractError::InvalidInput => "Invalid input",
            ContractError::NotOwner => "Not meeting owner",
            ContractError::AlreadyArchived => "Meeting already archived",
            ContractError::AttendanceNotFound => "Attendance not found",
            ContractError::ReplayDetected => "Replay detected",
            ContractError::StorageError => "Storage error",
        }
    }
}

pub fn panic_err(err: ContractError) -> ! {
    near_sdk::env::panic_str(err.as_ref());
}
