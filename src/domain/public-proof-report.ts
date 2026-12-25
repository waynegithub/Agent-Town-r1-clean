import {
  getPublicGuestbookState,
  type PublicGuestbookState
} from "./public-guestbook";
import {
  getPublicMissionTraceDirectoryState,
  type PublicMissionTraceDirectoryState
} from "./public-mission-trace-directory";
import {
  getPublicPassportDirectoryState,
  type PublicPassportDirectoryState
} from "./public-passport-directory";
import {
  getSubmittedProfileDirectoryState,
  type SubmittedProfileDirectoryState
} from "./submitted-profile-directory";

export type PublicProofReportCountId =
  | "submitted-profiles"
  | "public-passports"
  | "public-guestbook"
  | "mission-traces";

export type PublicProofReportCount = {
  id: PublicProofReportCountId;
  label: string;
  route: string;
  count: number;
  boundary: string;
};

export type PublicProofReportState = {
  counts: PublicProofReportCount[];
  totalPublicSurfaces: number;
  hasPublicSurfaces: boolean;
  emptyMessage: string;
};

export type PublicProofReportReaders = {
  submittedProfiles: () => SubmittedProfileDirectoryState;
  publicPassports: () => PublicPassportDirectoryState;
  publicGuestbook: () => PublicGuestbookState;
  publicMissionTraces: () => PublicMissionTraceDirectoryState;
};

const defaultReaders: PublicProofReportReaders = {
  submittedProfiles: getSubmittedProfileDirectoryState,
  publicPassports: getPublicPassportDirectoryState,
  publicGuestbook: getPublicGuestbookState,
  publicMissionTraces: getPublicMissionTraceDirectoryState
};

export function getPublicProofReportState(
  readers: PublicProofReportReaders = defaultReaders
): PublicProofReportState {
  const submittedProfileState = readers.submittedProfiles();
  const passportState = readers.publicPassports();
  const guestbookState = readers.publicGuestbook();
  const missionTraceState = readers.publicMissionTraces();

  const counts: PublicProofReportCount[] = [
    {
      id: "submitted-profiles",
      label: "Submitted profiles",
      route: "/profiles",
      count: submittedProfileState.profiles.length,
      boundary: "Profiles listed publicly with storage and listing consent."
    },
    {
      id: "public-passports",
      label: "Public passports",
      route: "/passports",
      count: passportState.passports.length,
      boundary: "Shared passports whose source profiles are still public."
    },
    {
      id: "public-guestbook",
      label: "Public guestbook entries",
      route: "/guestbook",
      count: guestbookState.entries.length,
      boundary: "Guestbook notes shared with consent to display them."
    },
    {
      id: "mission-traces",
      label: "Mission traces",
      route: "/mission-traces",
      count: missionTraceState.traces.length,
      boundary: "Mission summaries shared with consent to display them."
    }
  ];
  const totalPublicSurfaces = counts.reduce(
    (total, count) => total + count.count,
    0
  );

  return {
    counts,
    totalPublicSurfaces,
    hasPublicSurfaces: totalPublicSurfaces > 0,
    emptyMessage:
      "Agent Town has no current public submitted profiles, passports, guestbook entries, or mission traces in this local process."
  };
}
