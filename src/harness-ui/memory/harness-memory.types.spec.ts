/**
 * @module for-angular/harness-ui/memory/harness-memory.types.spec
 * @summary Unit coverage for the browser-safe memory-skill management contract
 * (SAA-4365 / SAA-4394): link rewriting, rewrite diffing, the rename and merge
 * previews, the confirmation gate, and custom-root validation. These helpers
 * mirror the B6 `plugins/memory` controller, so the specs pin the exact
 * before/after contract the UI emits.
 */
import {
  MEMORY_SKILL_NAME_MAX,
  MEMORY_SKILL_ROOT_MAX,
  buildMemoryMergePreview,
  buildMemoryRenamePreview,
  canApplyMemoryPreview,
  computeMemoryLinkRewrites,
  diffMemoryLinkRewrites,
  emptyMemoryConfirmation,
  isCustomMemorySkillRoot,
  isValidMemorySkillName,
  isValidMemorySkillRoot,
  memoryPreviewBlockers,
  normalizeMemorySkillName,
  rewriteMemorySkillLink,
  toMemoryApplyRequest,
  type HarnessMemoryConfirmation,
  type HarnessMemoryDiscoveryLink,
  type HarnessMemoryPreview,
  type HarnessMemorySkillSettings,
  type HarnessMemorySkillView,
} from "./harness-memory.types";

function skill(
  overrides: Partial<HarnessMemorySkillView> &
    Pick<HarnessMemorySkillView, "id" | "name">
): HarnessMemorySkillView {
  return {
    layer: "project",
    source: "project",
    root: "builtin",
    scope: null,
    outOfScope: [],
    evolutionDisabled: false,
    version: 1,
    linkCount: 0,
    evalCaseCount: 0,
    updatedAt: 1_700_000_000_000,
    ...overrides,
  };
}

function link(
  overrides: Partial<HarnessMemoryDiscoveryLink> & { id: string }
): HarnessMemoryDiscoveryLink {
  return {
    skill: "alpha",
    path: "/skills/alpha/SKILL.md",
    root: "builtin",
    writable: true,
    ...overrides,
  };
}

function confirmation(
  overrides: Partial<HarnessMemoryConfirmation> = {}
): HarnessMemoryConfirmation {
  return { ...emptyMemoryConfirmation(), ...overrides };
}

describe("rewriteMemorySkillLink", () => {
  it("rewrites a memory:// layer reference", () => {
    expect(
      rewriteMemorySkillLink("memory://project/old-skill", "old-skill", "new-skill")
    ).toBe("memory://project/new-skill");
    expect(
      rewriteMemorySkillLink(
        "memory://cross-session/old-skill/notes.md",
        "old-skill",
        "new-skill"
      )
    ).toBe("memory://cross-session/new-skill/notes.md");
    expect(
      rewriteMemorySkillLink(
        "memory://project/old-skill?ref=1",
        "old-skill",
        "new-skill"
      )
    ).toBe("memory://project/new-skill?ref=1");
  });

  it("rewrites a filesystem /skills/<name> path", () => {
    expect(
      rewriteMemorySkillLink("/workspace/skills/old-skill", "old-skill", "new-skill")
    ).toBe("/workspace/skills/new-skill");
    expect(
      rewriteMemorySkillLink(
        "/workspace/skills/old-skill/SKILL.md",
        "old-skill",
        "new-skill"
      )
    ).toBe("/workspace/skills/new-skill/SKILL.md");
    expect(
      rewriteMemorySkillLink(
        "/workspace/skills/old-skill\\SKILL.md",
        "old-skill",
        "new-skill"
      )
    ).toBe("/workspace/skills/new-skill\\SKILL.md");
  });

  it("leaves unrelated paths untouched", () => {
    expect(
      rewriteMemorySkillLink("/workspace/other/old-skill", "old-skill", "new-skill")
    ).toBe("/workspace/other/old-skill");
    expect(
      rewriteMemorySkillLink(
        "memory://project/other-skill",
        "old-skill",
        "new-skill"
      )
    ).toBe("memory://project/other-skill");
    expect(
      rewriteMemorySkillLink("https://example.test/old-skill", "old-skill", "new-skill")
    ).toBe("https://example.test/old-skill");
  });

  it("does not rewrite a partial segment match", () => {
    expect(
      rewriteMemorySkillLink("/skills/old-skill-extra", "old-skill", "new-skill")
    ).toBe("/skills/old-skill-extra");
    expect(
      rewriteMemorySkillLink(
        "memory://project/old-skill-extra",
        "old-skill",
        "new-skill"
      )
    ).toBe("memory://project/old-skill-extra");
  });

  it("does not rewrite blank or identical names", () => {
    expect(rewriteMemorySkillLink("/skills/old-skill", "", "new-skill")).toBe(
      "/skills/old-skill"
    );
    expect(rewriteMemorySkillLink("/skills/old-skill", "old-skill", "")).toBe(
      "/skills/old-skill"
    );
    expect(rewriteMemorySkillLink("/skills/old-skill", "old-skill", "old-skill")).toBe(
      "/skills/old-skill"
    );
  });

  it("treats regex metacharacters in the source name literally", () => {
    expect(rewriteMemorySkillLink("memory://project/a.b", "a.b", "c")).toBe(
      "memory://project/c"
    );
    expect(rewriteMemorySkillLink("memory://project/axb", "a.b", "c")).toBe(
      "memory://project/axb"
    );
  });
});

describe("computeMemoryLinkRewrites", () => {
  const links: HarnessMemoryDiscoveryLink[] = [
    link({ id: "l-alpha", skill: "alpha", path: "memory://project/alpha" }),
    link({ id: "l-target", skill: "beta", path: "/skills/beta/SKILL.md" }),
    link({
      id: "l-readonly",
      skill: "alpha",
      path: "/skills/alpha/readonly.md",
      writable: false,
    }),
    link({ id: "l-other", skill: "gamma", path: "/skills/gamma/SKILL.md" }),
  ];

  it("returns changed, unchanged, and read-only rows in input order", () => {
    const rows = computeMemoryLinkRewrites(
      [links[3], links[0], links[1], links[2]],
      ["alpha"],
      "beta"
    );

    expect(rows.map((row) => row.linkId)).toEqual([
      "l-other",
      "l-alpha",
      "l-target",
      "l-readonly",
    ]);

    const [other, alpha, target, readOnly] = rows;
    expect(other).toMatchObject({
      from: "gamma",
      to: "gamma",
      changed: false,
      reason: "unchanged",
    });
    expect(alpha).toMatchObject({
      from: "alpha",
      to: "beta",
      before: "memory://project/alpha",
      after: "memory://project/beta",
      changed: true,
    });
    expect(alpha.reason).toBeUndefined();
    expect(target).toMatchObject({
      from: "beta",
      to: "beta",
      before: "/skills/beta/SKILL.md",
      after: "/skills/beta/SKILL.md",
      changed: false,
      reason: "unchanged",
    });
    expect(readOnly).toMatchObject({
      from: "alpha",
      to: "alpha",
      before: "/skills/alpha/readonly.md",
      after: "/skills/alpha/readonly.md",
      changed: false,
      reason: "read-only",
    });
  });

  it("never rewrites a read-only link", () => {
    const [row] = computeMemoryLinkRewrites(
      [link({ id: "ro", skill: "alpha", path: "/skills/alpha/X", writable: false })],
      ["alpha"],
      "beta"
    );
    expect(row.after).toBe("/skills/alpha/X");
    expect(row.changed).toBe(false);
    expect(row.reason).toBe("read-only");
  });

  it("ignores a source name that equals the target name so the target is untouched", () => {
    const [row] = computeMemoryLinkRewrites(links, ["beta", "alpha"], "beta");
    expect(row.linkId).toBe("l-alpha");
    expect(row.changed).toBe(true);
    const targetRow = computeMemoryLinkRewrites(links, ["beta", "alpha"], "beta")[1];
    expect(targetRow.linkId).toBe("l-target");
    expect(targetRow.changed).toBe(false);
    expect(targetRow.after).toBe("/skills/beta/SKILL.md");
  });

  it("marks a writable source link whose path does not name the skill as unchanged", () => {
    const [row] = computeMemoryLinkRewrites(
      [link({ id: "m", skill: "alpha", path: "/skills/someone-else/X" })],
      ["alpha"],
      "beta"
    );
    expect(row).toMatchObject({
      from: "alpha",
      to: "beta",
      before: "/skills/someone-else/X",
      after: "/skills/someone-else/X",
      changed: false,
      reason: "unchanged",
    });
  });
});

describe("diffMemoryLinkRewrites", () => {
  it("splits rows into ordered changed / unchanged / read-only buckets", () => {
    const rows = computeMemoryLinkRewrites(
      [
        link({ id: "a", skill: "alpha", path: "/skills/alpha/A" }),
        link({ id: "b", skill: "beta", path: "/skills/beta/B" }),
        link({
          id: "c",
          skill: "alpha",
          path: "/skills/alpha/C",
          writable: false,
        }),
        link({ id: "d", skill: "delta", path: "/skills/delta/D" }),
      ],
      ["alpha"],
      "beta"
    );

    const diff = diffMemoryLinkRewrites(rows);
    expect(diff.changed.map((row) => row.linkId)).toEqual(["a"]);
    expect(diff.unchanged.map((row) => row.linkId)).toEqual(["b", "d"]);
    expect(diff.readOnly.map((row) => row.linkId)).toEqual(["c"]);
  });

  it("returns empty buckets for no rows", () => {
    expect(diffMemoryLinkRewrites([])).toEqual({
      changed: [],
      unchanged: [],
      readOnly: [],
    });
  });
});

describe("buildMemoryRenamePreview", () => {
  const target = skill({ id: "s-alpha", name: "alpha" });
  const links: HarnessMemoryDiscoveryLink[] = [
    link({ id: "l-alpha", skill: "alpha", path: "memory://project/alpha" }),
    link({ id: "l-beta", skill: "beta", path: "/skills/beta/SKILL.md" }),
    link({
      id: "l-ro",
      skill: "alpha",
      path: "/skills/alpha/readonly.md",
      writable: false,
    }),
  ];

  it("throws without a target", () => {
    expect(() =>
      buildMemoryRenamePreview(
        undefined as unknown as HarnessMemorySkillView,
        "beta",
        links
      )
    ).toThrow(/target is required/);
  });

  it("blocks an invalid new name", () => {
    const preview = buildMemoryRenamePreview(target, "Beta Skill!", links);
    expect(preview.blockedReasons).toEqual(["invalid-name"]);
    expect(canApplyMemoryPreview(preview, confirmation())).toBe(false);
    expect(toMemoryApplyRequest(preview, confirmation())).toBeUndefined();
  });

  it("blocks a name that did not change", () => {
    const preview = buildMemoryRenamePreview(target, "alpha", links);
    expect(preview.blockedReasons).toEqual(["unchanged-name"]);
    expect(preview.rewrites.every((row) => !row.changed)).toBe(true);
  });

  it("computes the link rewrite for a valid changed name", () => {
    const preview = buildMemoryRenamePreview(target, "beta", links);

    expect(preview.blockedReasons).toEqual([]);
    expect(preview.op).toBe("rename");
    expect(preview.targetName).toBe("beta");
    expect(preview.sources).toEqual([]);
    expect(preview.evalCaseCount).toBe(0);
    expect(preview.evolutionOptOut).toBe(false);
    expect(preview.requiresScopeConfirmation).toBe(false);
    expect(preview.requiresEvalConfirmation).toBe(false);
    expect(preview.requiresEvolutionConfirmation).toBe(false);
    expect(preview.requiresRootConfirmation).toBe(false);

    expect(preview.diff.changed.map((row) => row.linkId)).toEqual(["l-alpha"]);
    expect(preview.diff.unchanged.map((row) => row.linkId)).toEqual(["l-beta"]);
    expect(preview.diff.readOnly.map((row) => row.linkId)).toEqual(["l-ro"]);
    expect(preview.diff.changed[0].after).toBe("memory://project/beta");
  });

  it("requires the custom-root acknowledgement when the target is under the custom root", () => {
    expect(
      buildMemoryRenamePreview(
        skill({ id: "s-alpha", name: "alpha", root: "custom" }),
        "beta",
        links
      ).requiresRootConfirmation
    ).toBe(true);

    const settings: HarnessMemorySkillSettings = {
      customRoot: "/opt/skills",
      customLinks: [],
      evolutionEnabled: true,
      dedupedRoots: [],
    };
    expect(
      buildMemoryRenamePreview(
        skill({ id: "s-alpha", name: "alpha", root: "/opt/skills" }),
        "beta",
        links,
        settings
      ).requiresRootConfirmation
    ).toBe(true);
    expect(
      buildMemoryRenamePreview(
        skill({ id: "s-alpha", name: "alpha", root: "/opt/other" }),
        "beta",
        links,
        settings
      ).requiresRootConfirmation
    ).toBe(false);
  });

  it("reports 100% clear for a builtin rename with no confirmations", () => {
    const preview = buildMemoryRenamePreview(target, "beta", links);
    expect(memoryPreviewBlockers(preview, confirmation())).toEqual([]);
    expect(canApplyMemoryPreview(preview, confirmation())).toBe(true);
  });
});

describe("buildMemoryMergePreview", () => {
  const target = skill({
    id: "s-alpha",
    name: "alpha",
    outOfScope: ["target-out"],
    evalCaseCount: 1,
  });
  const beta = skill({
    id: "s-beta",
    name: "beta",
    scope: "beta scope",
    outOfScope: ["shared", "beta-out"],
    evalCaseCount: 2,
  });
  const gamma = skill({
    id: "s-gamma",
    name: "gamma",
    scope: "gamma scope",
    outOfScope: ["shared", "gamma-out"],
    evalCaseCount: 3,
    evolutionDisabled: true,
  });
  const links: HarnessMemoryDiscoveryLink[] = [
    link({ id: "l-alpha", skill: "alpha", path: "memory://project/alpha" }),
    link({ id: "l-beta", skill: "beta", path: "/skills/beta/SKILL.md" }),
    link({ id: "l-gamma", skill: "gamma", path: "memory://project/gamma" }),
    link({
      id: "l-ro",
      skill: "beta",
      path: "/skills/beta/readonly.md",
      writable: false,
    }),
  ];

  it("throws without a target", () => {
    expect(() =>
      buildMemoryMergePreview(
        undefined as unknown as HarnessMemorySkillView,
        [beta],
        links
      )
    ).toThrow(/target is required/);
  });

  it("blocks a merge with no distinct source", () => {
    const bare = skill({ id: "s-alpha", name: "alpha" });
    const none = buildMemoryMergePreview(bare, [], links);
    expect(none.blockedReasons).toEqual(["no-sources"]);
    expect(canApplyMemoryPreview(none, confirmation())).toBe(false);

    const onlyTarget = buildMemoryMergePreview(bare, [bare], links);
    expect(onlyTarget.sources).toEqual([]);
    expect(onlyTarget.blockedReasons).toEqual(["no-sources"]);
  });

  it("unions scope, sums eval cases, and detects the evolution opt-out", () => {
    const preview = buildMemoryMergePreview(
      target,
      [beta, gamma, target],
      links
    );

    expect(preview.op).toBe("merge");
    expect(preview.targetName).toBe("alpha");
    expect(preview.sources.map((source) => source.id)).toEqual([
      "s-beta",
      "s-gamma",
    ]);
    expect(preview.scope.inScope).toEqual(["beta scope", "gamma scope"]);
    expect(preview.scope.outOfScope).toEqual([
      "target-out",
      "shared",
      "beta-out",
      "gamma-out",
    ]);
    expect(preview.evalCaseCount).toBe(6);
    expect(preview.evolutionOptOut).toBe(true);
    expect(preview.requiresScopeConfirmation).toBe(true);
    expect(preview.requiresEvalConfirmation).toBe(true);
    expect(preview.requiresEvolutionConfirmation).toBe(true);
    expect(preview.requiresRootConfirmation).toBe(false);
  });

  it("rewrites source links to the surviving name and leaves the target untouched", () => {
    const preview = buildMemoryMergePreview(target, [beta, gamma], links);

    const byId = Object.fromEntries(
      preview.rewrites.map((row) => [row.linkId, row])
    );
    expect(byId["l-beta"]).toMatchObject({
      from: "beta",
      to: "alpha",
      before: "/skills/beta/SKILL.md",
      after: "/skills/alpha/SKILL.md",
      changed: true,
    });
    expect(byId["l-gamma"]).toMatchObject({
      from: "gamma",
      to: "alpha",
      before: "memory://project/gamma",
      after: "memory://project/alpha",
      changed: true,
    });
    expect(byId["l-alpha"]).toMatchObject({
      from: "alpha",
      to: "alpha",
      changed: false,
      reason: "unchanged",
    });
    expect(byId["l-ro"]).toMatchObject({
      changed: false,
      reason: "read-only",
      after: "/skills/beta/readonly.md",
    });
    expect(preview.diff.changed.map((row) => row.linkId)).toEqual([
      "l-beta",
      "l-gamma",
    ]);
  });

  it("requires the custom-root acknowledgement for a custom-root target", () => {
    const preview = buildMemoryMergePreview(
      skill({ id: "s-alpha", name: "alpha", root: "custom" }),
      [beta],
      links
    );
    expect(preview.requiresRootConfirmation).toBe(true);
  });
});

describe("memoryPreviewBlockers / canApplyMemoryPreview / toMemoryApplyRequest", () => {
  const target = skill({
    id: "s-alpha",
    name: "alpha",
    root: "custom",
    scope: "alpha scope",
    evalCaseCount: 1,
  });
  const source = skill({
    id: "s-beta",
    name: "beta",
    scope: "beta scope",
    evalCaseCount: 2,
    evolutionDisabled: true,
  });
  const links: HarnessMemoryDiscoveryLink[] = [
    link({ id: "l-beta", skill: "beta", path: "/skills/beta/SKILL.md" }),
    link({ id: "l-alpha", skill: "alpha", path: "memory://project/alpha" }),
  ];

  it("returns scope, eval, evolution, and root tokens until each confirmation lands", () => {
    const preview = buildMemoryMergePreview(target, [source], links);

    expect(memoryPreviewBlockers(preview, confirmation())).toEqual([
      "scope",
      "eval",
      "evolution",
      "root",
    ]);

    const partial = confirmation({ scopeConfirmed: true });
    expect(memoryPreviewBlockers(preview, partial)).toEqual([
      "eval",
      "evolution",
      "root",
    ]);

    const complete = confirmation({
      scopeConfirmed: true,
      evalConfirmed: true,
      evolutionAcknowledged: true,
      rootVerified: true,
    });
    expect(memoryPreviewBlockers(preview, complete)).toEqual([]);
    expect(canApplyMemoryPreview(preview, complete)).toBe(true);
  });

  it("prepends the preview token when the operation itself is blocked", () => {
    const preview: HarnessMemoryPreview = {
      ...buildMemoryMergePreview(target, [source], links),
      blockedReasons: ["no-sources"],
    };
    expect(memoryPreviewBlockers(preview, confirmation())).toEqual([
      "preview",
      "scope",
      "eval",
      "evolution",
      "root",
    ]);
    expect(canApplyMemoryPreview(preview, confirmation())).toBe(false);
  });

  it("returns undefined while blocked and emits only changed rewrites once clear", () => {
    const preview = buildMemoryMergePreview(target, [source], links);

    expect(toMemoryApplyRequest(preview, confirmation())).toBeUndefined();

    const complete = confirmation({
      scopeConfirmed: true,
      evalConfirmed: true,
      evolutionAcknowledged: true,
      rootVerified: true,
    });
    const request = toMemoryApplyRequest(preview, complete);

    expect(request).toBeDefined();
    expect(request).toMatchObject({
      op: "merge",
      targetSkillId: "s-alpha",
      targetName: "alpha",
      sourceSkillIds: ["s-beta"],
    });
    expect(request!.confirmation).toEqual(complete);
    expect(request!.confirmation).not.toBe(complete);
    expect(request!.rewrites.map((row) => row.linkId)).toEqual(["l-beta"]);
    expect(request!.rewrites.every((row) => row.changed)).toBe(true);
  });
});

describe("isCustomMemorySkillRoot", () => {
  it("treats the `custom` kind as custom", () => {
    expect(isCustomMemorySkillRoot("custom")).toBe(true);
  });

  it("matches the configured custom root path and ignores other roots", () => {
    const settings: HarnessMemorySkillSettings = {
      customRoot: "/opt/skills",
      customLinks: [],
      evolutionEnabled: true,
      dedupedRoots: [],
    };
    expect(isCustomMemorySkillRoot("/opt/skills", settings)).toBe(true);
    expect(isCustomMemorySkillRoot("/opt/other", settings)).toBe(false);
    expect(isCustomMemorySkillRoot("builtin", settings)).toBe(false);
    expect(isCustomMemorySkillRoot("builtin", null)).toBe(false);
  });
});

describe("isValidMemorySkillRoot", () => {
  it("accepts absolute, home-relative, and Windows drive/UNC roots", () => {
    for (const root of [
      "/srv/skills",
      "~",
      "~/skills",
      "~\\skills",
      "C:\\skills",
      "C:/skills",
      "\\\\server\\share\\skills",
    ]) {
      expect(isValidMemorySkillRoot(root)).toBe(true);
    }
  });

  it("rejects empty and relative roots", () => {
    for (const root of ["", "   ", "skills", "./skills", "../skills", "~name"]) {
      expect(isValidMemorySkillRoot(root)).toBe(false);
    }
  });

  it("rejects NUL bytes and overlong roots", () => {
    expect(isValidMemorySkillRoot("/bad\0root")).toBe(false);
    expect(
      isValidMemorySkillRoot("/" + "a".repeat(MEMORY_SKILL_ROOT_MAX - 1))
    ).toBe(true);
    expect(
      isValidMemorySkillRoot("/" + "a".repeat(MEMORY_SKILL_ROOT_MAX))
    ).toBe(false);
  });
});

describe("normalizeMemorySkillName / isValidMemorySkillName", () => {
  it("normalizes free text into a kebab-case candidate", () => {
    expect(normalizeMemorySkillName("  Fix Login Redirect! ")).toBe(
      "fix-login-redirect"
    );
    expect(normalizeMemorySkillName("a__b")).toBe("a-b");
    expect(normalizeMemorySkillName("--")).toBe("");
  });

  it("validates kebab-case names and bounds their length", () => {
    expect(isValidMemorySkillName("alpha")).toBe(true);
    expect(isValidMemorySkillName("alpha-beta-2")).toBe(true);
    expect(isValidMemorySkillName("Alpha")).toBe(false);
    expect(isValidMemorySkillName("alpha beta")).toBe(false);
    expect(isValidMemorySkillName("alpha-")).toBe(false);
    expect(isValidMemorySkillName("-alpha")).toBe(false);
    expect(isValidMemorySkillName("")).toBe(false);
    expect(isValidMemorySkillName("a".repeat(MEMORY_SKILL_NAME_MAX + 1))).toBe(
      false
    );
  });
});
