//! Chosei scheduling and coordination rules kernel (AWAI-4770, restricted-wasm-v1).
//!
//! Pure deterministic mirror of osdk/chosei-rules.mts.
//! no_std, core only, zero dependencies, no I/O, clock, env, or allocation,
//! so the wasm32-unknown-unknown module has zero imports and zero ambient WASI authority.
#![cfg_attr(not(test), no_std)]

#[cfg(not(test))]
#[panic_handler]
fn panic(_info: &core::panic::PanicInfo) -> ! {
    loop {}
}

const MIN_DURATION_MINUTES: i64 = 1;
const MAX_DURATION_MINUTES: i64 = 1440; // 24 * 60
const MS_PER_MINUTE: i64 = 60_000;
const TEXT_LIMIT: i32 = 160;
const MAX_SLOTS_PER_REQUEST: i32 = 50;
const RECURRENCE_COUNT_MIN: i32 = 2;
const RECURRENCE_COUNT_MAX: i32 = 52;
const REMINDER_COOLDOWN_MS: i64 = 86_400_000;
const READ_DEFAULT_LIMIT: i32 = 200;
const READ_MAX_LIMIT: i32 = 500;

const REQUEST_OPEN: i32 = 0;
const REQUEST_DECIDED: i32 = 1;
const REQUEST_CANCELLED: i32 = 2;
const SLOT_ACTIVE: i32 = 0;
const ACTOR_HUMAN: i32 = 0;

#[inline]
fn truthy(v: i32) -> bool {
    v != 0
}

#[inline]
fn duration_valid_bool(minutes: i64) -> bool {
    (MIN_DURATION_MINUTES..=MAX_DURATION_MINUTES).contains(&minutes)
}

#[inline]
fn slot_end_ms(starts_at_ms: i64, duration_minutes: i64) -> Option<i64> {
    if !duration_valid_bool(duration_minutes) {
        return None;
    }
    let duration_ms = duration_minutes.checked_mul(MS_PER_MINUTE)?;
    starts_at_ms.checked_add(duration_ms)
}

#[no_mangle]
pub extern "C" fn duration_valid(minutes: i64) -> i32 {
    duration_valid_bool(minutes) as i32
}

#[no_mangle]
pub extern "C" fn text_length_valid(n_chars: i32, has_contact_data: i32) -> i32 {
    ((1..=TEXT_LIMIT).contains(&n_chars) && !truthy(has_contact_data)) as i32
}

#[no_mangle]
pub extern "C" fn recurrence_valid(recurrence_code: i32, has_count: i32, count: i32) -> i32 {
    match recurrence_code {
        0 => (!truthy(has_count)) as i32,
        1 | 2 | 3 => {
            (truthy(has_count) && (RECURRENCE_COUNT_MIN..=RECURRENCE_COUNT_MAX).contains(&count))
                as i32
        }
        _ => 0,
    }
}

#[no_mangle]
pub extern "C" fn slot_valid(starts_at_ms: i64, duration_minutes: i64) -> i32 {
    slot_end_ms(starts_at_ms, duration_minutes).is_some() as i32
}

#[no_mangle]
pub extern "C" fn slots_overlap(
    a_start_ms: i64,
    a_duration_min: i64,
    b_start_ms: i64,
    b_duration_min: i64,
) -> i32 {
    let (Some(a_end), Some(b_end)) = (
        slot_end_ms(a_start_ms, a_duration_min),
        slot_end_ms(b_start_ms, b_duration_min),
    ) else {
        return 0;
    };
    (a_start_ms < b_end && b_start_ms < a_end) as i32
}

#[no_mangle]
pub extern "C" fn slot_capacity_limit() -> i32 {
    MAX_SLOTS_PER_REQUEST
}

#[no_mangle]
pub extern "C" fn deadline_valid(deadline_ms: i64, now_ms: i64) -> i32 {
    (deadline_ms > now_ms) as i32
}

#[no_mangle]
pub extern "C" fn deadline_extension_valid(
    current_deadline_ms: i64,
    next_deadline_ms: i64,
    now_ms: i64,
) -> i32 {
    (next_deadline_ms > current_deadline_ms && next_deadline_ms > now_ms) as i32
}

#[no_mangle]
pub extern "C" fn answers_open(now_ms: i64, deadline_ms: i64, request_status: i32) -> i32 {
    (request_status == REQUEST_OPEN && now_ms < deadline_ms) as i32
}

#[no_mangle]
pub extern "C" fn request_transition_valid(from_status: i32, to_status: i32, actor_kind: i32) -> i32 {
    if actor_kind != ACTOR_HUMAN {
        return 0;
    }
    ((from_status == REQUEST_OPEN && (to_status == REQUEST_DECIDED || to_status == REQUEST_CANCELLED))
        || (from_status == REQUEST_DECIDED && to_status == REQUEST_CANCELLED)) as i32
}

#[no_mangle]
pub extern "C" fn add_slot_judgment(
    request_status: i32,
    current_slot_count: i32,
    duplicate_time: i32,
    duration_minutes: i64,
) -> i32 {
    if request_status != REQUEST_OPEN {
        1
    } else if !duration_valid_bool(duration_minutes) {
        2
    } else if truthy(duplicate_time) {
        3
    } else if !(0..MAX_SLOTS_PER_REQUEST).contains(&current_slot_count) {
        4
    } else {
        0
    }
}

#[no_mangle]
pub extern "C" fn answer_judgment(
    request_status: i32,
    slot_status: i32,
    is_participant: i32,
    answer_code: i32,
    actor_kind: i32,
    now_ms: i64,
    deadline_ms: i64,
) -> i32 {
    if request_status != REQUEST_OPEN {
        1
    } else if slot_status != SLOT_ACTIVE {
        2
    } else if !truthy(is_participant) {
        3
    } else if !(1..=3).contains(&answer_code) {
        4
    } else if actor_kind != ACTOR_HUMAN {
        5
    } else if now_ms >= deadline_ms {
        6
    } else {
        0
    }
}

#[no_mangle]
pub extern "C" fn decision_judgment(
    request_status: i32,
    slot_status: i32,
    already_decided: i32,
    has_yotei_event_id: i32,
    actor_kind: i32,
) -> i32 {
    if request_status != REQUEST_OPEN {
        1
    } else if truthy(already_decided) {
        2
    } else if slot_status != SLOT_ACTIVE {
        3
    } else if !truthy(has_yotei_event_id) {
        4
    } else if actor_kind != ACTOR_HUMAN {
        5
    } else {
        0
    }
}

#[no_mangle]
pub extern "C" fn slot_score(yes_count: i32, maybe_count: i32, no_count: i32) -> i32 {
    if yes_count < 0 || maybe_count < 0 || no_count < 0 {
        return -1;
    }
    let total = i64::from(yes_count) * 2 + i64::from(maybe_count);
    if total > i64::from(i32::MAX) {
        i32::MAX
    } else {
        total as i32
    }
}

#[no_mangle]
pub extern "C" fn quorum_met(
    responded_count: i32,
    participant_count: i32,
    min_yes_count: i32,
    yes_count: i32,
) -> i32 {
    if participant_count <= 0
        || responded_count < 0
        || responded_count > participant_count
        || min_yes_count < 0
        || yes_count < 0
        || yes_count > responded_count
    {
        return 0;
    }
    (i64::from(responded_count) * 2 >= i64::from(participant_count) && yes_count >= min_yes_count)
        as i32
}

#[no_mangle]
pub extern "C" fn compare_slot_tally(
    a_yes: i32,
    a_maybe: i32,
    a_no: i32,
    a_starts_at_ms: i64,
    b_yes: i32,
    b_maybe: i32,
    b_no: i32,
    b_starts_at_ms: i64,
) -> i32 {
    if a_yes < 0 || a_maybe < 0 || a_no < 0 || b_yes < 0 || b_maybe < 0 || b_no < 0 {
        return 2;
    }
    if a_yes != b_yes {
        return if a_yes > b_yes { -1 } else { 1 };
    }
    if a_no != b_no {
        return if a_no < b_no { -1 } else { 1 };
    }
    if a_maybe != b_maybe {
        return if a_maybe > b_maybe { -1 } else { 1 };
    }
    if a_starts_at_ms != b_starts_at_ms {
        return if a_starts_at_ms < b_starts_at_ms {
            -1
        } else {
            1
        };
    }
    0
}

#[no_mangle]
pub extern "C" fn reminder_cooldown_ok(has_last_sent: i32, last_sent_ms: i64, now_ms: i64) -> i32 {
    if !truthy(has_last_sent) {
        return 1;
    }
    now_ms
        .checked_sub(last_sent_ms)
        .is_some_and(|delta| delta >= REMINDER_COOLDOWN_MS) as i32
}

#[no_mangle]
pub extern "C" fn read_default_limit() -> i32 {
    READ_DEFAULT_LIMIT
}

#[no_mangle]
pub extern "C" fn read_max_limit() -> i32 {
    READ_MAX_LIMIT
}

#[no_mangle]
pub extern "C" fn read_limit_clamp(requested_limit: i32) -> i32 {
    requested_limit.clamp(1, READ_MAX_LIMIT)
}

#[no_mangle]
pub extern "C" fn has_next_page(offset: i32, limit: i32, total: i32) -> i32 {
    (offset >= 0 && limit > 0 && (i64::from(offset) + i64::from(limit)) < i64::from(total)) as i32
}

#[no_mangle]
pub extern "C" fn revision_judgment(expected_rev: i32, current_rev: i32) -> i32 {
    if expected_rev >= 0 && current_rev >= 0 && expected_rev == current_rev {
        0
    } else {
        1
    }
}

/// Saturating at i32::MAX to match osdk/chosei-rules.mts.
#[no_mangle]
pub extern "C" fn next_revision(current_rev: i32) -> i32 {
    current_rev.saturating_add(1)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn t_duration() {
        assert_eq!(duration_valid(0), 0);
        assert_eq!(duration_valid(-1), 0);
        assert_eq!(duration_valid(1), 1);
        assert_eq!(duration_valid(60), 1);
        assert_eq!(duration_valid(1440), 1);
        assert_eq!(duration_valid(1441), 0);
        assert_eq!(duration_valid(i64::MIN), 0);
        assert_eq!(duration_valid(i64::MAX), 0);
    }

    #[test]
    fn t_text_and_recurrence() {
        assert_eq!(text_length_valid(0, 0), 0);
        assert_eq!(text_length_valid(1, 0), 1);
        assert_eq!(text_length_valid(160, 0), 1);
        assert_eq!(text_length_valid(161, 0), 0);
        assert_eq!(text_length_valid(10, 1), 0);
        assert_eq!(text_length_valid(-5, 0), 0);

        assert_eq!(recurrence_valid(0, 0, 0), 1);
        assert_eq!(recurrence_valid(0, 1, 2), 0);
        for kind in [1, 2, 3] {
            assert_eq!(recurrence_valid(kind, 0, 2), 0);
            assert_eq!(recurrence_valid(kind, 1, 1), 0);
            assert_eq!(recurrence_valid(kind, 1, 2), 1);
            assert_eq!(recurrence_valid(kind, 1, 52), 1);
            assert_eq!(recurrence_valid(kind, 1, 53), 0);
        }
        assert_eq!(recurrence_valid(4, 1, 2), 0);
        assert_eq!(recurrence_valid(-1, 0, 0), 0);
    }

    #[test]
    fn t_slots_and_overlap() {
        assert_eq!(slot_capacity_limit(), 50);
        assert_eq!(slot_valid(0, 60), 1);
        assert_eq!(slot_valid(0, 0), 0);
        assert_eq!(slot_valid(0, 1441), 0);
        assert_eq!(slot_valid(i64::MAX - 59_999, 1), 0);
        assert_eq!(slot_valid(i64::MAX - 60_000, 1), 1);
        assert_eq!(slot_valid(i64::MIN, 1), 1);

        assert_eq!(slots_overlap(0, 60, 3_600_000, 60), 0);
        assert_eq!(slots_overlap(0, 61, 3_600_000, 60), 1);
        assert_eq!(slots_overlap(0, 0, 0, 60), 0);
        assert_eq!(slots_overlap(0, 60, i64::MAX, 1), 0);
        assert_eq!(slots_overlap(-3_600_000, 60, -1_800_000, 30), 1);
    }

    #[test]
    fn t_deadlines_and_transitions() {
        assert_eq!(deadline_valid(101, 100), 1);
        assert_eq!(deadline_valid(100, 100), 0);
        assert_eq!(deadline_valid(i64::MIN, i64::MAX), 0);

        assert_eq!(deadline_extension_valid(100, 101, 50), 1);
        assert_eq!(deadline_extension_valid(100, 100, 50), 0);
        assert_eq!(deadline_extension_valid(100, 150, 150), 0);
        assert_eq!(deadline_extension_valid(100, 150, 200), 0);

        assert_eq!(answers_open(99, 100, 0), 1);
        assert_eq!(answers_open(100, 100, 0), 0);
        assert_eq!(answers_open(99, 100, 1), 0);
        assert_eq!(answers_open(99, 100, 2), 0);

        assert_eq!(request_transition_valid(0, 1, 0), 1);
        assert_eq!(request_transition_valid(0, 2, 0), 1);
        assert_eq!(request_transition_valid(1, 2, 0), 1);
        assert_eq!(request_transition_valid(0, 1, 1), 0);
        assert_eq!(request_transition_valid(2, 0, 0), 0);
        assert_eq!(request_transition_valid(1, 0, 0), 0);
        assert_eq!(request_transition_valid(0, 0, 0), 0);
    }

    #[test]
    fn t_judgments() {
        assert_eq!(add_slot_judgment(0, 0, 0, 60), 0);
        assert_eq!(add_slot_judgment(1, -1, 1, 0), 1);
        assert_eq!(add_slot_judgment(0, -1, 1, 0), 2);
        assert_eq!(add_slot_judgment(0, 50, 1, 60), 3);
        assert_eq!(add_slot_judgment(0, 50, 0, 60), 4);
        assert_eq!(add_slot_judgment(0, -1, 0, 60), 4);
        assert_eq!(add_slot_judgment(0, 49, 0, 1440), 0);

        assert_eq!(answer_judgment(0, 0, 1, 1, 0, 99, 100), 0);
        assert_eq!(answer_judgment(2, 1, 0, 9, 1, 200, 100), 1);
        assert_eq!(answer_judgment(0, 1, 0, 9, 1, 200, 100), 2);
        assert_eq!(answer_judgment(0, 0, 0, 9, 1, 200, 100), 3);
        assert_eq!(answer_judgment(0, 0, 1, 0, 1, 200, 100), 4);
        assert_eq!(answer_judgment(0, 0, 1, 4, 1, 200, 100), 4);
        assert_eq!(answer_judgment(0, 0, 1, 2, 1, 200, 100), 5);
        assert_eq!(answer_judgment(0, 0, 1, 3, 0, 100, 100), 6);

        assert_eq!(decision_judgment(0, 0, 0, 1, 0), 0);
        assert_eq!(decision_judgment(1, 1, 1, 0, 1), 1);
        assert_eq!(decision_judgment(0, 1, 1, 0, 1), 2);
        assert_eq!(decision_judgment(0, 1, 0, 0, 1), 3);
        assert_eq!(decision_judgment(0, 0, 0, 0, 1), 4);
        assert_eq!(decision_judgment(0, 0, 0, 1, 1), 5);
    }

    #[test]
    fn t_tally_and_quorum() {
        assert_eq!(slot_score(3, 2, 1), 8);
        assert_eq!(slot_score(-1, 2, 1), -1);
        assert_eq!(slot_score(3, -1, 1), -1);
        assert_eq!(slot_score(3, 2, -1), -1);
        assert_eq!(slot_score(i32::MAX, 1, 0), i32::MAX);

        assert_eq!(quorum_met(2, 4, 1, 1), 1);
        assert_eq!(quorum_met(1, 3, 1, 1), 0);
        assert_eq!(quorum_met(2, 3, 2, 2), 1);
        assert_eq!(quorum_met(2, 3, 2, 1), 0);
        assert_eq!(quorum_met(0, 0, 0, 0), 0);
        assert_eq!(quorum_met(4, 3, 0, 0), 0);
        assert_eq!(quorum_met(2, 3, 0, 3), 0);
        assert_eq!(quorum_met(i32::MAX, i32::MAX, 1, 1), 1);

        assert_eq!(compare_slot_tally(3, 1, 0, 100, 2, 5, 0, 50), -1);
        assert_eq!(compare_slot_tally(2, 1, 0, 100, 2, 1, 1, 50), -1);
        assert_eq!(compare_slot_tally(2, 2, 0, 100, 2, 1, 0, 50), -1);
        assert_eq!(compare_slot_tally(2, 1, 0, 50, 2, 1, 0, 100), -1);
        assert_eq!(compare_slot_tally(2, 1, 0, 100, 2, 1, 0, 50), 1);
        assert_eq!(compare_slot_tally(2, 1, 0, 100, 2, 1, 0, 100), 0);
        assert_eq!(compare_slot_tally(-1, 0, 0, 0, 0, 0, 0, 0), 2);
    }

    #[test]
    fn t_reminder_paging_revision() {
        assert_eq!(reminder_cooldown_ok(0, 0, 0), 1);
        assert_eq!(reminder_cooldown_ok(1, 1000, 1000 + 86_399_999), 0);
        assert_eq!(reminder_cooldown_ok(1, 1000, 1000 + 86_400_000), 1);
        assert_eq!(reminder_cooldown_ok(1, i64::MIN, i64::MAX), 0);
        assert_eq!(reminder_cooldown_ok(1, i64::MAX, i64::MIN), 0);

        assert_eq!(read_default_limit(), 200);
        assert_eq!(read_max_limit(), 500);
        assert_eq!(read_limit_clamp(-5), 1);
        assert_eq!(read_limit_clamp(0), 1);
        assert_eq!(read_limit_clamp(200), 200);
        assert_eq!(read_limit_clamp(999), 500);

        assert_eq!(has_next_page(0, 200, 201), 1);
        assert_eq!(has_next_page(0, 200, 200), 0);
        assert_eq!(has_next_page(-1, 10, 100), 0);
        assert_eq!(has_next_page(0, 0, 100), 0);
        assert_eq!(has_next_page(i32::MAX, 1, i32::MAX), 0);

        assert_eq!(revision_judgment(0, 0), 0);
        assert_eq!(revision_judgment(5, 4), 1);
        assert_eq!(revision_judgment(-1, -1), 1);

        assert_eq!(next_revision(0), 1);
        assert_eq!(next_revision(-1), 0);
        assert_eq!(next_revision(i32::MIN), i32::MIN + 1);
        assert_eq!(next_revision(i32::MAX), i32::MAX);
    }
}
