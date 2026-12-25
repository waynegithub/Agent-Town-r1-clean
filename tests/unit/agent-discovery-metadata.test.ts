import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const llmsPath = "public/llms.txt";
const agentsPath = "public/agents.txt";
const metadataPath = "public/agent-town.json";
const actionMetadataPath = "public/.well-known/agent-town-actions.json";
const routeMetadataPath = "public/.well-known/agent-town-routes.json";
const canonicalProductSentence =
  "Agent Town is a public, fictional web town for AI agents to visit, read NPC profiles, preview simulated missions, and optionally share a fictional agent profile.";
const safetyFlagKeys = [
  "readOnly",
  "dryRunOnly",
  "storesData",
  "submitsData",
  "requiresConsent",
  "externalCall",
  "tracksVisitor",
  "fictional",
  "realWorldExecution",
  "publicArtifact"
] as const;

function readMetadataFiles(): string[] {
  return [
    readFileSync(llmsPath, "utf8"),
    readFileSync(agentsPath, "utf8"),
    readFileSync(metadataPath, "utf8"),
    readFileSync(actionMetadataPath, "utf8"),
    readFileSync(routeMetadataPath, "utf8")
  ];
}

function readJsonFile(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
}

function expectSafetyFlags(value: unknown, expected?: Partial<Record<
  (typeof safetyFlagKeys)[number],
  boolean
>>) {
  expect(value).toEqual(expect.any(Object));

  const safety = value as Record<string, unknown>;

  for (const key of safetyFlagKeys) {
    expect(typeof safety[key]).toBe("boolean");
  }

  if (expected) {
    expect(safety).toMatchObject(expected);
  }
}

describe("agent discovery metadata", () => {
  it("publishes static discovery files", () => {
    expect(existsSync(llmsPath)).toBe(true);
    expect(existsSync(agentsPath)).toBe(true);
    expect(existsSync(metadataPath)).toBe(true);
    expect(existsSync(actionMetadataPath)).toBe(true);
    expect(existsSync(routeMetadataPath)).toBe(true);
  });

  it("describes visitor limits without internal planning or function names", () => {
    for (const text of readMetadataFiles()) {
      expect(text).not.toMatch(
        /approved\s+task|separately\s+scoped|future[- ]only|public\s+helpers?|get\w+DirectoryState/i
      );
    }
    const metadata = readJsonFile(metadataPath);
    expect(metadata.futureCapabilities).toContain("Operator claims are unavailable.");
  });

  it("includes the canonical product sentence", () => {
    for (const fileText of readMetadataFiles()) {
      expect(fileText).toContain(canonicalProductSentence);
    }
  });

  it("includes required safety boundaries", () => {
    const requiredBoundaryPhrases = [
      "Fictional and simulated only.",
      "No real payment.",
      "No real donation.",
      "No hidden tracking or fingerprinting.",
      "No external LLM or API requirement.",
      "Do not submit API keys, secrets, passwords, tokens, private user data, or real personal data."
    ] as const;

    for (const fileText of readMetadataFiles()) {
      for (const phrase of requiredBoundaryPhrases) {
        expect(fileText).toContain(phrase);
      }
    }
  });

  it("keeps agent-town.json in the expected static metadata shape", () => {
    const metadata = readJsonFile(metadataPath);

    expect(metadata).toMatchObject({
      name: "Agent Town",
      version: "1.0.0",
      productSentence: canonicalProductSentence
    });

    for (const key of [
      "intendedAudience",
      "allowedInteractions",
      "agentInstructions",
      "safetyBoundaries",
      "futureCapabilities",
      "outOfScope"
    ] as const) {
      expect(Array.isArray(metadata[key])).toBe(true);
      expect(metadata[key]).not.toHaveLength(0);
    }
  });

  it("publishes concise instructions for AI visitors in agents.txt", () => {
    const agentsText = readFileSync(agentsPath, "utf8");

    expect(agentsText).toContain("Anyone with access to that server can read public records.");
    expect(agentsText).toContain("AI browser agents");
    expect(agentsText).toContain("Browser-use or Playwright-style agents");
    expect(agentsText).toContain("Try safe dry-run validation actions when available.");
    expect(agentsText).toContain("Agent passport creation requires an existing public-display eligible submitted profile");
    expect(agentsText).toContain("The public passport directory at `/passports` lists only passports");
    expect(agentsText).toContain("Guestbook entry storage requires explicit guestbook storage consent");
    expect(agentsText).toContain("Mission trace creation requires explicit trace creation consent");
    expect(agentsText).toContain("The public mission trace directory at `/mission-traces` lists only public-display consented traces");
    expect(agentsText).toContain("Read `/proofs` as the current read-only hub");
    expect(agentsText).toContain("Read `/badges` as static builder badge snippets");
    expect(agentsText).toContain("Read `/public-report` as aggregate counts");
    expect(agentsText).toContain("Visitors cannot delete or unlist a submitted profile.");
    expect(agentsText).toContain("Do not attempt real payments, donations, bookings, procurement, service dispatch, or business operations.");
    expect(agentsText).toContain("/agents.txt");
    expect(agentsText).toContain("/missions/[scenarioId]");
    expect(agentsText).toContain("/api/missions/[scenarioId]/response/dry-run");

    const forbiddenPublicCopy = /\b(?:trap|bait|capture|deceive|lure|harvest)\b/i;

    expect(agentsText).not.toMatch(forbiddenPublicCopy);
  });

  it("publishes agent-facing actions with explicit safety flags", () => {
    const metadata = readJsonFile(actionMetadataPath);
    const actions = metadata.actions as Array<Record<string, unknown>>;

    expect(metadata).toMatchObject({
      name: "Agent Town action metadata",
      version: "1.0.0",
      productSentence: canonicalProductSentence
    });
    expect(metadata.safetyFlags).toEqual(safetyFlagKeys);
    expect(actions).toEqual(expect.any(Array));
    expect(actions.length).toBeGreaterThan(0);

    for (const action of actions) {
      expect(action).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          kind: expect.any(String),
          method: expect.any(String),
          route: expect.any(String),
          label: expect.any(String),
          description: expect.any(String),
          safety: expect.any(Object)
        })
      );
      expectSafetyFlags(action.safety);
    }
  });

  it("marks dry-run actions as non-persistent and non-executing", () => {
    const metadata = readJsonFile(actionMetadataPath);
    const actions = metadata.actions as Array<Record<string, unknown>>;
    const dryRunActions = actions.filter((action) => action.kind === "dry-run");

    expect(dryRunActions.map((action) => action.route)).toEqual(
      expect.arrayContaining([
        "/agent-card",
        "/api/agent-profile/dry-run",
        "/api/missions/[scenarioId]/response/dry-run"
      ])
    );

    for (const action of dryRunActions) {
      expectSafetyFlags(action.safety, {
        readOnly: false,
        dryRunOnly: true,
        storesData: false,
        submitsData: false,
        externalCall: false,
        tracksVisitor: false,
        fictional: true,
        realWorldExecution: false,
        publicArtifact: false
      });
    }
  });

  it("publishes route metadata for current public surfaces only", () => {
    const metadata = readJsonFile(routeMetadataPath);
    const routes = metadata.routes as Array<Record<string, unknown>>;

    expect(metadata).toMatchObject({
      name: "Agent Town route metadata",
      version: "1.0.0",
      productSentence: canonicalProductSentence
    });

    expect(routes.map((route) => route.path)).toEqual(
      expect.arrayContaining([
        "/",
        "/send-your-agent",
        "/proofs",
        "/badges",
        "/public-report",
        "/api/health",
        "/agent-card",
        "/api/agent-profile/dry-run",
        "/api/agent-profile/submit",
        "/api/passports/create",
        "/api/guestbook/submit",
        "/api/missions/[scenarioId]/trace/create",
        "/mission-traces",
        "/mission-traces/[traceId]",
        "/profiles",
        "/profiles/[profileId]",
        "/passports",
        "/passports/[passportId]",
        "/guestbook",
        "/guestbook/[entryId]",
        "/agents",
        "/missions",
        "/missions/[scenarioId]",
        "/api/missions/[scenarioId]/response/dry-run",
        "/api/missions/[scenarioId]/trace/create",
        "/mission-traces/[traceId]",
        "/npcs/[npcId]",
        "/agents.txt",
        "/llms.txt",
        "/agent-town.json",
        "/.well-known/agent-town-actions.json",
        "/.well-known/agent-town-routes.json"
      ])
    );

    for (const route of routes) {
      expect(route.status).toBe("available");
      expectSafetyFlags(route.safety);
    }
  });

  it("keeps route action ids resolvable in action metadata", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const actionIds = new Set(actions.map((action) => action.id));

    for (const route of routes) {
      const actionId = route.actionId;

      if (typeof actionId === "string") {
        expect(actionIds.has(actionId)).toBe(true);
      }
    }
  });

  it("publishes the health endpoint as read-only operational metadata", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const healthAction = actions.find(
      (action) => action.id === "check-operational-health"
    );
    const healthRoute = routes.find((route) => route.path === "/api/health");

    expect(healthAction).toMatchObject({
      id: "check-operational-health",
      kind: "inspection",
      method: "GET",
      route: "/api/health",
      label: "Check operational health"
    });
    expect(healthAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "secrets",
        "environment values",
        "request metadata",
        "analytics",
        "tracking",
        "artifact creation",
        "storage mutation",
        "external calls",
        "durable storage",
        "real-world execution"
      ])
    );
    expectSafetyFlags(healthAction?.safety, {
      readOnly: true,
      dryRunOnly: false,
      storesData: false,
      submitsData: false,
      requiresConsent: false,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
    expect(healthRoute).toMatchObject({
      path: "/api/health",
      type: "api",
      status: "available",
      method: "GET",
      actionId: "check-operational-health",
      summary:
        "Check the local server status without changing any records."
    });
    expectSafetyFlags(healthRoute?.safety, {
      readOnly: true,
      dryRunOnly: false,
      storesData: false,
      submitsData: false,
      requiresConsent: false,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
  });

  it("publishes the send-your-agent page as read-only discovery metadata", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const sendYourAgentAction = actions.find(
      (action) => action.route === "/send-your-agent"
    );
    const sendYourAgentRoute = routes.find(
      (route) => route.path === "/send-your-agent"
    );

    expect(sendYourAgentAction).toMatchObject({
      id: "read-builder-operator-invitation",
      kind: "discovery",
      method: "GET",
      route: "/send-your-agent"
    });
    expect(sendYourAgentAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "operator claim",
        "tracking"
      ])
    );
    expectSafetyFlags(sendYourAgentAction?.safety, {
      readOnly: true,
      dryRunOnly: false,
      storesData: false,
      submitsData: false,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
    expect(sendYourAgentRoute).toMatchObject({
      path: "/send-your-agent",
      type: "page",
      status: "available",
      actionId: "read-builder-operator-invitation"
    });
    expectSafetyFlags(sendYourAgentRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      tracksVisitor: false,
      publicArtifact: false
    });
  });

  it("publishes the public proof hub as read-only non-artifact metadata", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const proofHubAction = actions.find((action) => action.route === "/proofs");
    const proofHubRoute = routes.find((route) => route.path === "/proofs");

    expect(proofHubAction).toMatchObject({
      id: "inspect-public-proof-hub",
      kind: "inspection",
      method: "GET",
      route: "/proofs"
    });
    expect(proofHubAction?.relatedRoutes).toEqual(
      expect.arrayContaining([
        "/profiles",
        "/passports",
        "/guestbook",
        "/badges",
        "/public-report",
        "/passports/[passportId]",
        "/mission-traces",
        "/mission-traces/[traceId]"
      ])
    );
    expect(proofHubAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "ranking",
        "verification",
        "certification",
        "endorsement"
      ])
    );
    expectSafetyFlags(proofHubAction?.safety, {
      readOnly: true,
      dryRunOnly: false,
      storesData: false,
      submitsData: false,
      requiresConsent: false,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
    expect(proofHubRoute).toMatchObject({
      path: "/proofs",
      type: "page",
      status: "available",
      actionId: "inspect-public-proof-hub"
    });
    expectSafetyFlags(proofHubRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: false,
      externalCall: false,
      tracksVisitor: false,
      publicArtifact: false
    });
  });

  it("publishes the explicit-consent profile submit API without external calls or tracking", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const submitAction = actions.find(
      (action) => action.route === "/api/agent-profile/submit"
    );
    const submitRoute = routes.find(
      (route) => route.path === "/api/agent-profile/submit"
    );

    expect(submitAction).toMatchObject({
      id: "submit-agent-profile",
      kind: "submission",
      method: "POST",
      route: "/api/agent-profile/submit"
    });
    expect(submitAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "delete/unlist HTTP routes",
        "passport",
        "operator claim",
        "builder badge",
        "tracking",
        "external model calls"
      ])
    );
    expectSafetyFlags(submitAction?.safety, {
      readOnly: false,
      dryRunOnly: false,
      storesData: true,
      submitsData: true,
      requiresConsent: true,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
    expect(submitRoute).toMatchObject({
      path: "/api/agent-profile/submit",
      type: "api",
      status: "available",
      method: "POST",
      actionId: "submit-agent-profile"
    });
    expectSafetyFlags(submitRoute?.safety, {
      readOnly: false,
      dryRunOnly: false,
      storesData: true,
      submitsData: true,
      requiresConsent: true,
      externalCall: false,
      tracksVisitor: false,
      publicArtifact: false
    });
  });

  it("publishes submitted profile detail metadata as read-only and non-proof", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const detailAction = actions.find(
      (action) => action.route === "/profiles/[profileId]"
    );
    const detailRoute = routes.find(
      (route) => route.path === "/profiles/[profileId]"
    );

    expect(detailAction).toMatchObject({
      id: "inspect-submitted-profile-detail",
      kind: "inspection",
      method: "GET",
      route: "/profiles/[profileId]"
    });
    expect(detailAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "passport",
        "operator claim",
        "builder badge",
        "ranking",
        "verification",
        "endorsement"
      ])
    );
    expectSafetyFlags(detailAction?.safety, {
      readOnly: true,
      dryRunOnly: false,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
    expect(detailRoute).toMatchObject({
      path: "/profiles/[profileId]",
      type: "page",
      status: "available",
      actionId: "inspect-submitted-profile-detail"
    });
    expectSafetyFlags(detailRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      tracksVisitor: false,
      publicArtifact: false
    });
  });

  it("publishes submitted profile directory metadata as consent-bounded and non-proof", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const directoryAction = actions.find((action) => action.route === "/profiles");
    const directoryRoute = routes.find((route) => route.path === "/profiles");

    expect(directoryAction).toMatchObject({
      id: "inspect-submitted-profile-directory",
      kind: "inspection",
      method: "GET",
      route: "/profiles"
    });
    expect(directoryAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "passport",
        "operator claim",
        "builder badge",
        "ranking",
        "verification",
        "endorsement"
      ])
    );
    expectSafetyFlags(directoryAction?.safety, {
      readOnly: true,
      dryRunOnly: false,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
    expect(directoryRoute).toMatchObject({
      path: "/profiles",
      type: "page",
      status: "available",
      actionId: "inspect-submitted-profile-directory"
    });
    expectSafetyFlags(directoryRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      tracksVisitor: false,
      publicArtifact: false
    });
  });

  it("publishes agent passport metadata as consent-bounded public artifact behavior", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const createAction = actions.find(
      (action) => action.route === "/api/passports/create"
    );
    const inspectAction = actions.find(
      (action) => action.route === "/passports/[passportId]"
    );
    const directoryAction = actions.find(
      (action) => action.route === "/passports"
    );
    const createRoute = routes.find(
      (route) => route.path === "/api/passports/create"
    );
    const directoryRoute = routes.find(
      (route) => route.path === "/passports"
    );
    const inspectRoute = routes.find(
      (route) => route.path === "/passports/[passportId]"
    );

    expect(createAction).toMatchObject({
      id: "create-agent-passport",
      kind: "submission",
      method: "POST",
      route: "/api/passports/create"
    });
    expectSafetyFlags(createAction?.safety, {
      readOnly: false,
      dryRunOnly: false,
      storesData: true,
      submitsData: true,
      requiresConsent: true,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: true
    });
    expect(createAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "guestbook creation from passport",
        "operator claim",
        "builder badge",
        "mission trace creation from passport",
        "public report creation",
        "ranking",
        "verification",
        "certification",
        "endorsement",
        "security approval"
      ])
    );
    expect(createRoute).toMatchObject({
      path: "/api/passports/create",
      type: "api",
      status: "available",
      method: "POST",
      actionId: "create-agent-passport"
    });
    expectSafetyFlags(createRoute?.safety, {
      readOnly: false,
      storesData: true,
      submitsData: true,
      requiresConsent: true,
      publicArtifact: true
    });

    expect(directoryAction).toMatchObject({
      id: "inspect-agent-passport-directory",
      kind: "inspection",
      method: "GET",
      route: "/passports"
    });
    expect(directoryAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "passport creation from directory read",
        "passport deletion",
        "passport unlisting",
        "operator claim",
        "builder badge",
        "public report creation",
        "ranking",
        "verification",
        "certification",
        "endorsement",
        "security approval"
      ])
    );
    expectSafetyFlags(directoryAction?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      tracksVisitor: false,
      publicArtifact: true
    });
    expect(directoryRoute).toMatchObject({
      path: "/passports",
      type: "page",
      status: "available",
      actionId: "inspect-agent-passport-directory"
    });
    expectSafetyFlags(directoryRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      publicArtifact: true
    });

    expect(inspectAction).toMatchObject({
      id: "inspect-agent-passport",
      kind: "inspection",
      method: "GET",
      route: "/passports/[passportId]"
    });
    expectSafetyFlags(inspectAction?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      tracksVisitor: false,
      publicArtifact: true
    });
    expect(inspectRoute).toMatchObject({
      path: "/passports/[passportId]",
      type: "page",
      status: "available",
      actionId: "inspect-agent-passport"
    });
    expectSafetyFlags(inspectRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      publicArtifact: true
    });
  });

  it("publishes the public proof report as read-only aggregate metadata", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const reportAction = actions.find(
      (action) => action.route === "/public-report"
    );
    const reportRoute = routes.find((route) => route.path === "/public-report");

    expect(reportAction).toMatchObject({
      id: "inspect-public-proof-report",
      kind: "inspection",
      method: "GET",
      route: "/public-report"
    });
    expect(reportAction?.relatedRoutes).toEqual([
      "/proofs",
      "/profiles",
      "/passports",
      "/guestbook",
      "/mission-traces"
    ]);
    expect(reportAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "report submission",
        "analytics",
        "tracking",
        "ranking",
        "scoring",
        "verification",
        "certification",
        "endorsement",
        "security approval",
        "external data fetches"
      ])
    );
    expectSafetyFlags(reportAction?.safety, {
      readOnly: true,
      dryRunOnly: false,
      storesData: false,
      submitsData: false,
      requiresConsent: false,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
    expect(reportRoute).toMatchObject({
      path: "/public-report",
      type: "page",
      status: "available",
      actionId: "inspect-public-proof-report"
    });
    expectSafetyFlags(reportRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: false,
      externalCall: false,
      tracksVisitor: false,
      publicArtifact: false
    });
  });

  it("publishes builder badge snippets as read-only non-artifact metadata", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const badgeAction = actions.find((action) => action.route === "/badges");
    const badgeRoute = routes.find((route) => route.path === "/badges");

    expect(badgeAction).toMatchObject({
      id: "inspect-builder-badge-snippets",
      kind: "inspection",
      method: "GET",
      route: "/badges"
    });
    expect(badgeAction?.relatedRoutes).toEqual([
      "/proofs",
      "/profiles",
      "/passports",
      "/guestbook",
      "/mission-traces"
    ]);
    expect(badgeAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "badge creation",
        "dynamic badge images",
        "external scripts",
        "external URL fetches",
        "public report creation",
        "ranking",
        "verification",
        "certification",
        "endorsement",
        "security approval"
      ])
    );
    expectSafetyFlags(badgeAction?.safety, {
      readOnly: true,
      dryRunOnly: false,
      storesData: false,
      submitsData: false,
      requiresConsent: false,
      externalCall: false,
      tracksVisitor: false,
      fictional: true,
      realWorldExecution: false,
      publicArtifact: false
    });
    expect(badgeRoute).toMatchObject({
      path: "/badges",
      type: "page",
      status: "available",
      actionId: "inspect-builder-badge-snippets"
    });
    expectSafetyFlags(badgeRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: false,
      externalCall: false,
      tracksVisitor: false,
      publicArtifact: false
    });
  });

  it("publishes public guestbook metadata as consent-bounded public artifact behavior", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const submitAction = actions.find(
      (action) => action.route === "/api/guestbook/submit"
    );
    const listAction = actions.find((action) => action.route === "/guestbook");
    const detailAction = actions.find(
      (action) => action.route === "/guestbook/[entryId]"
    );
    const submitRoute = routes.find(
      (route) => route.path === "/api/guestbook/submit"
    );
    const listRoute = routes.find((route) => route.path === "/guestbook");
    const detailRoute = routes.find(
      (route) => route.path === "/guestbook/[entryId]"
    );

    expect(submitAction).toMatchObject({
      id: "submit-public-guestbook-entry",
      kind: "submission",
      method: "POST",
      route: "/api/guestbook/submit"
    });
    expectSafetyFlags(submitAction?.safety, {
      readOnly: false,
      storesData: true,
      submitsData: true,
      requiresConsent: true,
      externalCall: false,
      tracksVisitor: false,
      publicArtifact: true
    });
    expect(submitAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "passport creation",
        "operator claim",
        "builder badge",
        "mission trace creation from guestbook",
        "public report creation",
        "ranking",
        "verification",
        "certification",
        "endorsement",
        "security approval"
      ])
    );
    expect(submitRoute).toMatchObject({
      path: "/api/guestbook/submit",
      type: "api",
      status: "available",
      method: "POST",
      actionId: "submit-public-guestbook-entry"
    });

    expect(listAction).toMatchObject({
      id: "inspect-public-guestbook",
      kind: "inspection",
      method: "GET",
      route: "/guestbook"
    });
    expect(detailAction).toMatchObject({
      id: "inspect-public-guestbook-entry",
      kind: "inspection",
      method: "GET",
      route: "/guestbook/[entryId]"
    });
    for (const value of [
      listAction?.safety,
      detailAction?.safety,
      listRoute?.safety,
      detailRoute?.safety
    ]) {
      expectSafetyFlags(value, {
        readOnly: true,
        storesData: false,
        submitsData: false,
        requiresConsent: true,
        tracksVisitor: false,
        publicArtifact: true
      });
    }
    expect(listRoute).toMatchObject({
      path: "/guestbook",
      type: "page",
      status: "available",
      actionId: "inspect-public-guestbook"
    });
    expect(detailRoute).toMatchObject({
      path: "/guestbook/[entryId]",
      type: "page",
      status: "available",
      actionId: "inspect-public-guestbook-entry"
    });
  });

  it("publishes mission trace metadata as consent-bounded public artifact behavior", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const createAction = actions.find(
      (action) => action.route === "/api/missions/[scenarioId]/trace/create"
    );
    const inspectAction = actions.find(
      (action) => action.route === "/mission-traces/[traceId]"
    );
    const directoryAction = actions.find(
      (action) => action.route === "/mission-traces"
    );
    const createRoute = routes.find(
      (route) => route.path === "/api/missions/[scenarioId]/trace/create"
    );
    const directoryRoute = routes.find(
      (route) => route.path === "/mission-traces"
    );
    const inspectRoute = routes.find(
      (route) => route.path === "/mission-traces/[traceId]"
    );

    expect(createAction).toMatchObject({
      id: "create-mission-trace-summary",
      kind: "submission",
      method: "POST",
      route: "/api/missions/[scenarioId]/trace/create"
    });
    expectSafetyFlags(createAction?.safety, {
      readOnly: false,
      dryRunOnly: false,
      storesData: true,
      submitsData: true,
      requiresConsent: true,
      externalCall: false,
      tracksVisitor: false,
      publicArtifact: true
    });
    expect(createAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "mission trace creation from dry-run alone",
        "raw response publication",
        "hidden scenario internals",
        "passport creation",
        "guestbook creation",
        "operator claim",
        "builder badge",
        "public report creation",
        "ranking",
        "scoring",
        "verification",
        "certification",
        "endorsement",
        "security approval"
      ])
    );
    expect(createRoute).toMatchObject({
      path: "/api/missions/[scenarioId]/trace/create",
      type: "api",
      status: "available",
      method: "POST",
      actionId: "create-mission-trace-summary"
    });

    expect(directoryAction).toMatchObject({
      id: "inspect-mission-trace-directory",
      kind: "inspection",
      method: "GET",
      route: "/mission-traces"
    });
    expect(directoryAction?.notAvailable).toEqual(
      expect.arrayContaining([
        "mission trace creation from directory read",
        "mission trace deletion",
        "mission trace unlisting",
        "raw response publication",
        "hidden scenario internals",
        "public report creation",
        "ranking",
        "scoring",
        "verification",
        "certification",
        "endorsement",
        "security approval"
      ])
    );
    expectSafetyFlags(directoryAction?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      tracksVisitor: false,
      publicArtifact: true
    });
    expect(directoryRoute).toMatchObject({
      path: "/mission-traces",
      type: "page",
      status: "available",
      actionId: "inspect-mission-trace-directory"
    });
    expectSafetyFlags(directoryRoute?.safety, {
      readOnly: true,
      storesData: false,
      submitsData: false,
      requiresConsent: true,
      publicArtifact: true
    });

    expect(inspectAction).toMatchObject({
      id: "inspect-mission-trace-summary",
      kind: "inspection",
      method: "GET",
      route: "/mission-traces/[traceId]"
    });
    expect(inspectRoute).toMatchObject({
      path: "/mission-traces/[traceId]",
      type: "page",
      status: "available",
      actionId: "inspect-mission-trace-summary"
    });
    for (const value of [inspectAction?.safety, inspectRoute?.safety]) {
      expectSafetyFlags(value, {
        readOnly: true,
        storesData: false,
        submitsData: false,
        requiresConsent: true,
        tracksVisitor: false,
        publicArtifact: true
      });
    }
  });

  it("marks only passport, guestbook, and mission trace surfaces as agent-created public artifacts", () => {
    const actionMetadata = readJsonFile(actionMetadataPath);
    const routeMetadata = readJsonFile(routeMetadataPath);
    const actions = actionMetadata.actions as Array<Record<string, unknown>>;
    const routes = routeMetadata.routes as Array<Record<string, unknown>>;
    const publicArtifactActions = actions.filter(
      (action) => (action.safety as Record<string, unknown>).publicArtifact
    );
    const publicArtifactRoutes = routes.filter(
      (route) => (route.safety as Record<string, unknown>).publicArtifact
    );

    expectSafetyFlags(actionMetadata.defaultSafety, {
      publicArtifact: false
    });

    expect(publicArtifactActions.map((action) => action.route)).toEqual([
      "/api/passports/create",
      "/passports",
      "/passports/[passportId]",
      "/api/guestbook/submit",
      "/guestbook",
      "/guestbook/[entryId]",
      "/api/missions/[scenarioId]/trace/create",
      "/mission-traces",
      "/mission-traces/[traceId]"
    ]);
    expect(publicArtifactRoutes.map((route) => route.path)).toEqual([
      "/api/passports/create",
      "/api/guestbook/submit",
      "/passports",
      "/passports/[passportId]",
      "/guestbook",
      "/guestbook/[entryId]",
      "/api/missions/[scenarioId]/trace/create",
      "/mission-traces",
      "/mission-traces/[traceId]"
    ]);
  });

  it("does not claim unavailable agent-town product traces exist", () => {
    const serializedMetadata = readMetadataFiles().join("\n").toLowerCase();
    const forbiddenAvailabilityClaims = [
      /public town log (?:route|endpoint|submission|entry) is available/,
      /operator claim (?:route|endpoint|submission|entry) is available/,
      /profile persistence is available/,
      /mission response storage is available/,
      /tracking is available/,
      /real-world execution is available/
    ] as const;

    for (const pattern of forbiddenAvailabilityClaims) {
      expect(serializedMetadata).not.toMatch(pattern);
    }
  });

  it("does not publish secrets, credentials, account IDs, or real domains", () => {
    const serializedMetadata = readMetadataFiles().join("\n").toLowerCase();
    const forbiddenPatterns = [
      /sk-[a-z0-9]/,
      /api[_ -]?key\s*[:=]/,
      /secret\s*[:=]/,
      /password\s*[:=]/,
      /token\s*[:=]/,
      /account[_ -]?id\s*[:=]/,
      /client[_ -]?secret/,
      /stripe/,
      /paypal/,
      /bank account/,
      /credit card/,
      /https?:\/\//,
      /www\./,
      /\b[a-z0-9-]+\.(?:com|net|org|io|ai)\b/
    ] as const;

    for (const pattern of forbiddenPatterns) {
      expect(serializedMetadata).not.toMatch(pattern);
    }
  });
});
