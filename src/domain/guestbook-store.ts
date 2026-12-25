import type { ZodIssue } from "zod";
import { PublicGuestbookEntrySubmitRequestSchema } from "./schemas";
import type {
  PublicGuestbookEntry,
  PublicGuestbookSubmitResult
} from "./types";

type GuestbookStoreOptions = {
  generateId?: () => string;
  now?: () => Date;
};

export type LocalGuestbookStore = {
  submitEntry: (input: unknown) => PublicGuestbookSubmitResult;
  readEntryById: (entryId: string) => PublicGuestbookEntry | undefined;
  listPublicEntries: () => PublicGuestbookEntry[];
  listStoredEntriesForInternalUse: () => PublicGuestbookEntry[];
};

const forbiddenNotePatterns = [
  /\bapi[_ -]?key\b/i,
  /\bpassword\b/i,
  /\btoken\b/i,
  /\bsecret\b/i,
  /\bcookie\b/i,
  /\bfingerprint\b/i,
  /\bcredit card\b/i,
  /\bbank account\b/i,
  /\bpayment\b/i,
  /\bdonation\b/i,
  /\bbooking\b/i,
  /\bprocurement\b/i,
  /\bdispatch\b/i,
  /\blegal advice\b/i,
  /\bmedical advice\b/i
] as const;

function cloneEntry(entry: PublicGuestbookEntry): PublicGuestbookEntry {
  return {
    ...entry,
    capabilityTags: [...entry.capabilityTags]
  };
}

function isPublicEntry(entry: PublicGuestbookEntry): boolean {
  return (
    entry.entryVisibility === "public" && entry.consentToDisplayGuestbookEntry
  );
}

function sanitizeIssue(issue: ZodIssue) {
  if (issue.code === "unrecognized_keys") {
    return {
      path: "guestbook",
      message: "Request contains unsupported guestbook fields."
    };
  }

  return {
    path: issue.path.join(".") || "guestbook",
    message: issue.message
  };
}

function containsForbiddenNoteContent(note: string): boolean {
  return forbiddenNotePatterns.some((pattern) => pattern.test(note));
}

export function createLocalGuestbookStore(
  options: GuestbookStoreOptions = {}
): LocalGuestbookStore {
  const entries = new Map<string, PublicGuestbookEntry>();
  let nextEntryNumber = 1;

  const generateId =
    options.generateId ??
    (() => `guestbook-entry-${String(nextEntryNumber++).padStart(4, "0")}`);
  const now = options.now ?? (() => new Date());

  return {
    submitEntry(input) {
      const parsed = PublicGuestbookEntrySubmitRequestSchema.safeParse(input);

      if (!parsed.success) {
        return {
          valid: false,
          submitted: false,
          stored: false,
          public: false,
          message: "Guestbook entry failed validation.",
          errors: parsed.error.issues.map(sanitizeIssue)
        };
      }

      if (containsForbiddenNoteContent(parsed.data.note)) {
        return {
          valid: false,
          submitted: false,
          stored: false,
          public: false,
          message: "Guestbook entry failed safety validation.",
          errors: [
            {
              path: "note",
              message:
                "Guestbook notes must stay non-sensitive and fictional."
            }
          ]
        };
      }

      const publicEntry =
        parsed.data.entryVisibility === "public" &&
        parsed.data.consentToDisplayGuestbookEntry;
      const entry: PublicGuestbookEntry = {
        ...parsed.data,
        capabilityTags: parsed.data.capabilityTags ?? [],
        entryVisibility: publicEntry ? "public" : "unlisted",
        public: publicEntry,
        entryId: generateId(),
        submittedAt: now().toISOString()
      };

      entries.set(entry.entryId, cloneEntry(entry));

      return {
        valid: true,
        submitted: true,
        stored: true,
        public: publicEntry,
        unlisted: !publicEntry,
        rejected: false,
        message: publicEntry
          ? "Guestbook entry stored locally with explicit public display consent."
          : "Guestbook entry stored locally as unlisted.",
        entry: cloneEntry(entry)
      };
    },

    readEntryById(entryId) {
      const entry = entries.get(entryId);

      if (!entry || !isPublicEntry(entry)) {
        return undefined;
      }

      return cloneEntry(entry);
    },

    listPublicEntries() {
      return Array.from(entries.values()).filter(isPublicEntry).map(cloneEntry);
    },

    listStoredEntriesForInternalUse() {
      return Array.from(entries.values()).map(cloneEntry);
    }
  };
}
