import { describe, expect, it } from "vitest";
import {
  getPublicProofReportState,
  type PublicProofReportReaders
} from "../../src/domain/public-proof-report";

function createReaders(counts: {
  profiles?: number;
  passports?: number;
  entries?: number;
  traces?: number;
}): PublicProofReportReaders {
  return {
    submittedProfiles: () => ({
      profiles: Array.from({ length: counts.profiles ?? 0 }, () => ({})) as never[]
    }),
    publicPassports: () => ({
      passports: Array.from({ length: counts.passports ?? 0 }, () => ({})) as never[]
    }),
    publicGuestbook: () => ({
      entries: Array.from({ length: counts.entries ?? 0 }, () => ({})) as never[]
    }),
    publicMissionTraces: () => ({
      traces: Array.from({ length: counts.traces ?? 0 }, () => ({})) as never[]
    })
  };
}

describe("public proof report state", () => {
  it("returns an empty aggregate state when all public directories are empty", () => {
    const state = getPublicProofReportState(createReaders({}));

    expect(state.totalPublicSurfaces).toBe(0);
    expect(state.hasPublicSurfaces).toBe(false);
    expect(state.emptyMessage).toContain("no current public submitted profiles");
    expect(state.counts.map((count) => count.count)).toEqual([0, 0, 0, 0]);
  });

  it("counts only the records returned by public directories", () => {
    const state = getPublicProofReportState(
      createReaders({
        profiles: 2,
        passports: 1,
        entries: 3,
        traces: 4
      })
    );

    expect(state.totalPublicSurfaces).toBe(10);
    expect(state.hasPublicSurfaces).toBe(true);
    expect(state.counts).toEqual([
      expect.objectContaining({
        id: "submitted-profiles",
        route: "/profiles",
        count: 2,
        label: "Submitted profiles"
      }),
      expect.objectContaining({
        id: "public-passports",
        route: "/passports",
        count: 1,
        label: "Public passports"
      }),
      expect.objectContaining({
        id: "public-guestbook",
        route: "/guestbook",
        count: 3,
        label: "Public guestbook entries"
      }),
      expect.objectContaining({
        id: "mission-traces",
        route: "/mission-traces",
        count: 4,
        label: "Mission traces"
      })
    ]);
  });
});
