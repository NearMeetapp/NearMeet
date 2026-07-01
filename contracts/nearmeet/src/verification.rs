use crate::meeting::MeetingStore;
use crate::types::{VerificationKind, VerificationRecord};

pub fn finalize_attendance(
    meetings: &mut MeetingStore,
    meeting_id: &str,
    verification_hash: String,
) -> VerificationRecord {
    meetings.push_verification(
        meeting_id,
        VerificationKind::AttendanceFinalized,
        verification_hash.clone(),
    );
    VerificationRecord {
        kind: VerificationKind::AttendanceFinalized,
        timestamp: near_sdk::env::block_timestamp(),
        verification_hash,
    }
}

pub fn list_verifications(meetings: &MeetingStore, meeting_id: &str) -> Vec<VerificationRecord> {
    meetings.get_verifications(meeting_id)
}
