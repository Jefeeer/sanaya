import assert from "node:assert/strict";
import test from "node:test";
import type { InquiryRecord } from "../lib/store.ts";
import { filterInquiries, splitBookings, statusCounts } from "../components/admin-inquiries/inquiry-utils.ts";

const record = (overrides: Partial<InquiryRecord> = {}): InquiryRecord => ({
  id: "00000000-0000-4000-8000-000000000001", createdAt: "2026-10-20T01:00:00.000Z", updatedAt: "2026-10-20T01:00:00.000Z",
  status: "new", notes: "", name: "Ana Santos", phone: "+639171234567", email: "ana@example.com",
  eventType: "Wedding", date: "2026-12-10", altDate: "", guests: 120, budget: "", contactVia: "", packageId: "classic", message: "",
  ...overrides,
});

test("filters by status and searches contact fields case-insensitively", () => {
  const records = [record(), record({ id: "00000000-0000-4000-8000-000000000002", name: "Ben Cruz", email: "BEN@example.com", status: "booked" })];
  assert.deepEqual(filterInquiries(records, "booked", "ben").map((item) => item.name), ["Ben Cruz"]);
  assert.equal(filterInquiries(records, "new", "ben").length, 0);
  assert.equal(filterInquiries(records, "all", "0917").length, 0);
  assert.equal(filterInquiries(records, "all", "+63917").length, 2);
});

test("counts every inquiry by status", () => {
  const counts = statusCounts([record(), record({ status: "booked" }), record({ status: "booked" })]);
  assert.deepEqual(counts, { all: 3, new: 1, contacted: 0, booked: 2, closed: 0 });
});

test("splits bookings around Manila today and sorts each group", () => {
  const records = [record({ date: "2026-10-25", status: "booked" }), record({ date: "2026-11-02", status: "booked" }), record({ date: "2026-09-01", status: "booked" }), record({ date: "2026-12-01", status: "new" })];
  const result = splitBookings(records, "2026-10-25");
  assert.deepEqual(result.upcoming.map((item) => item.date), ["2026-10-25", "2026-11-02"]);
  assert.deepEqual(result.past.map((item) => item.date), ["2026-09-01"]);
});
