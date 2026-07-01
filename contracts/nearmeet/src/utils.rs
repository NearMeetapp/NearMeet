use crate::errors::{panic_err, ContractError};

pub fn assert_not_empty(value: &str, field: &str) {
    if value.trim().is_empty() {
        near_sdk::env::panic_str(&format!("{} cannot be empty", field));
    }
}

pub fn assert_meeting_id(meeting_id: &str) {
    assert_not_empty(meeting_id, "meeting_id");
    if meeting_id.len() > 64 {
        panic_err(ContractError::InvalidInput);
    }
}

pub fn assert_hash(hash: &str) {
    assert_not_empty(hash, "metadata_hash");
    if hash.len() > 128 {
        panic_err(ContractError::InvalidInput);
    }
}

pub fn calc_duration(join_time: u64, leave_time: u64) -> u64 {
    if leave_time > join_time {
        leave_time - join_time
    } else {
        0
    }
}
