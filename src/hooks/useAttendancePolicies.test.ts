import { describe, expect, it } from "vitest";
import {
  calcEffectiveDays,
  calcLopDays,
  determineStatus,
  type AttendancePolicies,
} from "./useAttendancePolicies";

const policies: AttendancePolicies = {
  office_start_time: "10:00",
  grace_period_minutes: 15,
  half_day_after_time: "12:00",
  min_full_day_hours: 7.5,
  half_day_min_hours: 5,
  saturday_full_day_hours: 5,
  auto_absent_if_no_checkin: true,
  week_off_days: [0],
};

describe("completed or HR-approved attendance", () => {
  it("does not count unfinished legacy present or half-day records towards pay", () => {
    expect(
      calcEffectiveDays([
        { status: "present", check_out: null },
        { status: "half_day" },
      ]),
    ).toBe(0);
  });
  it("counts a recorded HR full-day or half-day exception without checkout", () => {
    expect(
      calcEffectiveDays([
        { status: "present", hr_approved: true },
        { status: "half_day", hr_approved: true },
      ]),
    ).toBe(1.5);
  });
  it("retains completed full-day and half-day weights", () => {
    expect(
      calcEffectiveDays([
        { status: "present", check_out: "2026-12-28T12:00:00Z" },
        { status: "half_day", check_out: "2026-12-28T10:00:00Z" },
        { status: "absent", check_out: "2026-12-28T06:00:00Z" },
      ]),
    ).toBe(1.5);
  });
  it("keeps an unfinished self check-in unpaid", () => {
    expect(
      determineStatus(new Date(2026, 11, 28, 10), null, policies).status,
    ).toBe("absent");
  });
  it("deducts unpaid unfinished attendance while preserving approved paid leave", () => {
    expect(
      calcLopDays(
        3,
        [
          { status: "present", check_out: null },
          { status: "half_day", hr_approved: true },
        ],
        [{ days_count: 1, is_paid: true }],
      ),
    ).toBe(1.5);
  });
  it("retains weekday and Saturday completed-shift thresholds", () => {
    expect(
      determineStatus(
        new Date(2026, 11, 28, 10),
        new Date(2026, 11, 28, 17, 30),
        policies,
      ).status,
    ).toBe("present");
    expect(
      determineStatus(
        new Date(2026, 11, 26, 10),
        new Date(2026, 11, 26, 15),
        policies,
      ).status,
    ).toBe("present");
  });
});
