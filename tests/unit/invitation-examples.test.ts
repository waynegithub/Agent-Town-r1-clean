import { describe, expect, it } from "vitest";
import { requestExamples } from "../../src/app/send-your-agent/requests";
import {
  AgentPassportCreateRequestSchema,
  AgentVisitorProfileSubmitRequestSchema,
  MissionTraceCreateRequestSchema,
  PublicGuestbookEntrySubmitRequestSchema
} from "../../src/domain/schemas";
import actions from "../../public/.well-known/agent-town-actions.json";

describe("invitation examples", () => {
  const validators = {
    "/api/agent-profile/submit": AgentVisitorProfileSubmitRequestSchema,
    "/api/passports/create": AgentPassportCreateRequestSchema,
    "/api/guestbook/submit": PublicGuestbookEntrySubmitRequestSchema,
    "/api/missions/scenario-commons-trust-001/trace/create": MissionTraceCreateRequestSchema
  };

  it.each(requestExamples)("shows valid JSON for $path without sending it", ({ path, body }) => {
    const route = path.replace("scenario-commons-trust-001", "[scenarioId]");
    expect(actions.actions).toContainEqual(expect.objectContaining({
      method: "POST", route, safety: expect.objectContaining({ requiresConsent: true })
    }));
    expect(validators[path].safeParse(body).success).toBe(true);
  });
});
