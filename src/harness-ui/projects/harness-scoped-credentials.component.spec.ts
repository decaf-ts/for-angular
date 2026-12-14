import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { HarnessScopedCredentialsComponent } from "@decaf-ts/for-angular/harness-ui";
import type {
  BindingScopeSelector,
  CredentialBindingView,
  EffectiveCredentialBinding,
} from "../api/types";
import {
  createFakeHarnessApi,
  credentialBindingView,
  effectiveCredentialBinding,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from "../testing/harness-ui-testing";

const ORG_BINDING = credentialBindingView({
  id: "cred-org",
  key: "OPENAI_API_KEY",
  scopeType: "organization",
  scopeId: "organization",
  secretRef: "secretRef:ORG_OPENAI",
  provider: "openai",
});

const WORKSPACE_BINDING = credentialBindingView({
  id: "cred-ws",
  key: "JIRA_TOKEN",
  scopeType: "workspace",
  scopeId: "ws-1",
  organizationId: "org-1",
  secretRef: "secretRef:WS_JIRA",
  provider: "jira",
});

const PROJECT_BINDING = credentialBindingView({
  id: "cred-proj",
  key: "GITHUB_TOKEN",
  scopeType: "project",
  scopeId: "p1",
  organizationId: "org-1",
  secretRef: "secretRef:PROJ_GH",
  provider: "github",
});

function effective(
  binding: CredentialBindingView
): EffectiveCredentialBinding {
  return effectiveCredentialBinding({ binding });
}

describe("HarnessScopedCredentialsComponent", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessScopedCredentialsComponent],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    inputs: Record<string, unknown> = { scopeId: "p1", workspaceId: "ws-1" }
  ): ComponentFixture<HarnessScopedCredentialsComponent> {
    return mountHarness(HarnessScopedCredentialsComponent, inputs);
  }

  function byTestId<T extends HTMLElement = HTMLElement>(
    fixture: ComponentFixture<HarnessScopedCredentialsComponent>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  function row(fixture: ComponentFixture<HarnessScopedCredentialsComponent>, key: string) {
    return byTestId(fixture, `credential-row-${key}`);
  }

  function setInput(
    fixture: ComponentFixture<HarnessScopedCredentialsComponent>,
    testId: string,
    value: string
  ): void {
    const input = byTestId<HTMLInputElement>(fixture, testId);
    input!.value = value;
    input!.dispatchEvent(new Event("input", { bubbles: true }));
    fixture.detectChanges();
  }

  function openAdd(
    fixture: ComponentFixture<HarnessScopedCredentialsComponent>
  ): void {
    byTestId<HTMLButtonElement>(fixture, "credential-add")?.click();
    fixture.detectChanges();
  }

  function save(
    fixture: ComponentFixture<HarnessScopedCredentialsComponent>
  ): void {
    byTestId<HTMLButtonElement>(fixture, "credential-save")?.click();
    fixture.detectChanges();
  }

  function formError(
    fixture: ComponentFixture<HarnessScopedCredentialsComponent>
  ): string {
    return normalizeText(byTestId(fixture, "credential-form-error")?.textContent);
  }

  function respondWithScopes(
    scopes: Partial<Record<"project" | "workspace" | "organization", CredentialBindingView[]>>
  ): void {
    api.credentials.mockImplementation((scope: BindingScopeSelector = {}) => {
      if (scope.projectId) return of(scopes.project ?? []);
      if (scope.workspaceId) return of(scopes.workspace ?? []);
      return of(scopes.organization ?? []);
    });
  }

  function respondWithEffective(
    byKey: Record<string, EffectiveCredentialBinding>
  ): void {
    api.effectiveCredential.mockImplementation(
      (_scope: BindingScopeSelector, key: string) =>
        of(byKey[key] ?? effective(WORKSPACE_BINDING))
    );
  }

  it("renders the empty state when no binding exists at any scope", () => {
    const fixture = mount();

    expect(normalizeText(byTestId(fixture, "credentials-empty")?.textContent)).toBe(
      "harness.credentials.empty"
    );
    expect(fixture.componentInstance.rows()).toEqual([]);
    expect(byTestId(fixture, "credential-add")).not.toBeNull();
  });

  it("renders a project override with its source and runtime secret reference", () => {
    respondWithScopes({ project: [PROJECT_BINDING] });
    respondWithEffective({ GITHUB_TOKEN: effective(PROJECT_BINDING) });

    const fixture = mount();

    const projectRow = row(fixture, "GITHUB_TOKEN");
    expect(projectRow).not.toBeNull();
    expect(
      normalizeText(byTestId(fixture, "credential-effective-GITHUB_TOKEN")?.textContent)
    ).toBe("harness.credentials.source.projectOverride");
    expect(
      byTestId(fixture, "credential-effective-GITHUB_TOKEN")?.getAttribute("data-source")
    ).toBe("project");
    expect(
      normalizeText(byTestId(fixture, "credential-runtime-GITHUB_TOKEN")?.textContent)
    ).toBe("secretRef:PROJ_GH");
    expect(byTestId(fixture, "credential-remove-GITHUB_TOKEN")).not.toBeNull();
    expect(byTestId(fixture, "credential-override-GITHUB_TOKEN")).toBeNull();
    expect(normalizeText(projectRow?.textContent)).toContain("github");
  });

  it("renders inherited workspace and organization bindings with their effective source", () => {
    respondWithScopes({
      workspace: [WORKSPACE_BINDING],
      organization: [ORG_BINDING],
    });
    respondWithEffective({
      JIRA_TOKEN: effective(WORKSPACE_BINDING),
      OPENAI_API_KEY: effective(ORG_BINDING),
    });

    const fixture = mount();

    expect(
      byTestId(fixture, "credential-effective-JIRA_TOKEN")?.getAttribute("data-source")
    ).toBe("workspace");
    expect(
      normalizeText(byTestId(fixture, "credential-effective-JIRA_TOKEN")?.textContent)
    ).toBe("harness.credentials.source.inheritedWorkspace");
    expect(
      normalizeText(byTestId(fixture, "credential-runtime-JIRA_TOKEN")?.textContent)
    ).toBe("secretRef:WS_JIRA");
    expect(byTestId(fixture, "credential-override-JIRA_TOKEN")).not.toBeNull();
    expect(byTestId(fixture, "credential-remove-JIRA_TOKEN")).toBeNull();

    expect(
      byTestId(fixture, "credential-effective-OPENAI_API_KEY")?.getAttribute(
        "data-source"
      )
    ).toBe("organization");
    expect(
      normalizeText(
        byTestId(fixture, "credential-effective-OPENAI_API_KEY")?.textContent
      )
    ).toBe("harness.credentials.source.inheritedOrganization");
    expect(
      normalizeText(row(fixture, "OPENAI_API_KEY")?.textContent)
    ).toContain("secretRef:ORG_OPENAI");
  });

  it("adds a credential binding at the project scope", () => {
    respondWithScopes({});
    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, "credential-add")?.click();
    fixture.detectChanges();

    (byTestId<HTMLInputElement>(fixture, "credential-key-input") as HTMLInputElement).value =
      "NEW_KEY";
    byTestId<HTMLInputElement>(fixture, "credential-key-input")?.dispatchEvent(
      new Event("input", { bubbles: true })
    );
    (byTestId<HTMLInputElement>(
      fixture,
      "credential-secretref-input"
    ) as HTMLInputElement).value = "secretRef:NEW_VALUE";
    byTestId<HTMLInputElement>(fixture, "credential-secretref-input")?.dispatchEvent(
      new Event("input", { bubbles: true })
    );
    (byTestId<HTMLInputElement>(
      fixture,
      "credential-provider-input"
    ) as HTMLInputElement).value = "custom";
    byTestId<HTMLInputElement>(fixture, "credential-provider-input")?.dispatchEvent(
      new Event("input", { bubbles: true })
    );
    fixture.detectChanges();

    byTestId<HTMLButtonElement>(fixture, "credential-save")?.click();
    fixture.detectChanges();

    expect(api.createCredential).toHaveBeenCalledWith(
      { projectId: "p1" },
      expect.objectContaining({
        key: "NEW_KEY",
        secretRef: "secretRef:NEW_VALUE",
        provider: "custom",
      })
    );
    expect(fixture.componentInstance.adding()).toBe(false);
  });

  it("overrides an inherited binding with a project-scoped value", () => {
    respondWithScopes({ workspace: [WORKSPACE_BINDING] });
    respondWithEffective({ JIRA_TOKEN: effective(WORKSPACE_BINDING) });

    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, "credential-override-JIRA_TOKEN")?.click();
    fixture.detectChanges();

    const keyInput = byTestId<HTMLInputElement>(
      fixture,
      "credential-key-input"
    ) as HTMLInputElement;
    expect(keyInput.value).toBe("JIRA_TOKEN");
    expect(keyInput.readOnly).toBe(true);
    expect(
      (byTestId<HTMLInputElement>(
        fixture,
        "credential-secretref-input"
      ) as HTMLInputElement).value
    ).toBe("secretRef:WS_JIRA");

    (byTestId<HTMLInputElement>(
      fixture,
      "credential-secretref-input"
    ) as HTMLInputElement).value = "secretRef:PROJ_JIRA";
    byTestId<HTMLInputElement>(fixture, "credential-secretref-input")?.dispatchEvent(
      new Event("input", { bubbles: true })
    );
    fixture.detectChanges();

    byTestId<HTMLButtonElement>(fixture, "credential-save")?.click();
    fixture.detectChanges();

    expect(api.createCredential).toHaveBeenCalledWith(
      { projectId: "p1" },
      expect.objectContaining({ key: "JIRA_TOKEN", secretRef: "secretRef:PROJ_JIRA" })
    );
  });

  it("removes a direct project override through the delete endpoint after inline confirmation", () => {
    respondWithScopes({ project: [PROJECT_BINDING] });
    respondWithEffective({ GITHUB_TOKEN: effective(PROJECT_BINDING) });

    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, "credential-remove-GITHUB_TOKEN")?.click();
    fixture.detectChanges();

    const confirm = byTestId(fixture, "credential-remove-confirm-GITHUB_TOKEN");
    expect(confirm).not.toBeNull();
    expect(confirm?.getAttribute("role")).toBe("alert");
    expect(api.deleteCredential).not.toHaveBeenCalled();

    byTestId<HTMLButtonElement>(
      fixture,
      "credential-remove-confirm-button-GITHUB_TOKEN"
    )?.click();
    fixture.detectChanges();

    expect(api.deleteCredential).toHaveBeenCalledWith("cred-proj", "org-1");
  });

  it("cancels an inline remove confirmation without deleting", () => {
    respondWithScopes({ project: [PROJECT_BINDING] });
    respondWithEffective({ GITHUB_TOKEN: effective(PROJECT_BINDING) });

    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, "credential-remove-GITHUB_TOKEN")?.click();
    fixture.detectChanges();
    expect(
      byTestId(fixture, "credential-remove-confirm-GITHUB_TOKEN")
    ).not.toBeNull();

    byTestId<HTMLButtonElement>(
      fixture,
      "credential-remove-cancel-GITHUB_TOKEN"
    )?.click();
    fixture.detectChanges();

    expect(api.deleteCredential).not.toHaveBeenCalled();
    expect(
      byTestId(fixture, "credential-remove-confirm-GITHUB_TOKEN")
    ).toBeNull();
    expect(byTestId(fixture, "credential-remove-GITHUB_TOKEN")).not.toBeNull();
  });

  it("rejects an empty key and a non-reference secret before calling the API", () => {
    respondWithScopes({});
    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, "credential-add")?.click();
    fixture.detectChanges();

    (byTestId<HTMLInputElement>(
      fixture,
      "credential-secretref-input"
    ) as HTMLInputElement).value = "plain-value";
    byTestId<HTMLInputElement>(fixture, "credential-secretref-input")?.dispatchEvent(
      new Event("input", { bubbles: true })
    );
    byTestId<HTMLButtonElement>(fixture, "credential-save")?.click();
    fixture.detectChanges();

    expect(
      normalizeText(byTestId(fixture, "credential-form-error")?.textContent)
    ).toBe("harness.credentials.validation.key");
    expect(api.createCredential).not.toHaveBeenCalled();

    (byTestId<HTMLInputElement>(fixture, "credential-key-input") as HTMLInputElement).value =
      "KEY";
    byTestId<HTMLInputElement>(fixture, "credential-key-input")?.dispatchEvent(
      new Event("input", { bubbles: true })
    );
    byTestId<HTMLButtonElement>(fixture, "credential-save")?.click();
    fixture.detectChanges();

    expect(
      normalizeText(byTestId(fixture, "credential-form-error")?.textContent)
    ).toBe("harness.credentials.validation.secretRef");
    expect(api.createCredential).not.toHaveBeenCalled();
  });

  it("rejects a raw-secret-shaped secretRef without calling the API or rendering it", () => {
    respondWithScopes({});
    const fixture = mount();
    openAdd(fixture);

    setInput(fixture, "credential-key-input", "GITHUB_TOKEN");
    setInput(
      fixture,
      "credential-secretref-input",
      "secretRef:" + "ghp_" + "abcdefghijklmnopqrstuvwxyz0123456789"
    );
    save(fixture);

    expect(formError(fixture)).toBe("harness.credentials.validation.secretRef");
    expect(api.createCredential).not.toHaveBeenCalled();
    expect(normalizeText(harnessRoot(fixture).textContent)).not.toContain("ghp_");
  });

  it("rejects invalid credential key shapes without calling the API", () => {
    respondWithScopes({});
    const fixture = mount();
    openAdd(fixture);
    setInput(fixture, "credential-secretref-input", "secretRef:VALID_KEY");

    for (const badKey of ["bad key", "a/b", "a$b"]) {
      setInput(fixture, "credential-key-input", badKey);
      save(fixture);

      expect(formError(fixture)).toBe(
        "harness.credentials.validation.keyFormat"
      );
      expect(api.createCredential).not.toHaveBeenCalled();
    }
  });

  it("accepts a 120-character key and rejects a 121-character key", () => {
    respondWithScopes({});
    const fixture = mount();
    openAdd(fixture);

    const maxKey = "A".repeat(120);
    setInput(fixture, "credential-key-input", maxKey);
    setInput(fixture, "credential-secretref-input", "secretRef:VALID_KEY");
    save(fixture);

    expect(api.createCredential).toHaveBeenCalledTimes(1);
    expect(api.createCredential).toHaveBeenCalledWith(
      { projectId: "p1" },
      expect.objectContaining({ key: maxKey })
    );

    openAdd(fixture);
    setInput(fixture, "credential-key-input", "A".repeat(121));
    setInput(fixture, "credential-secretref-input", "secretRef:VALID_KEY");
    save(fixture);

    expect(formError(fixture)).toBe(
      "harness.credentials.validation.keyFormat"
    );
    expect(api.createCredential).toHaveBeenCalledTimes(1);
  });

  it("rejects an invalid optional provider without calling the API", () => {
    respondWithScopes({});
    const fixture = mount();
    openAdd(fixture);

    setInput(fixture, "credential-key-input", "VALID_KEY");
    setInput(fixture, "credential-secretref-input", "secretRef:VALID_KEY");
    setInput(fixture, "credential-provider-input", "bad provider");
    save(fixture);

    expect(formError(fixture)).toBe("harness.credentials.validation.provider");
    expect(api.createCredential).not.toHaveBeenCalled();
  });

  it("renders workspace-scoped overrides with the workspace source label", () => {
    respondWithScopes({ workspace: [WORKSPACE_BINDING] });
    respondWithEffective({ JIRA_TOKEN: effective(WORKSPACE_BINDING) });

    const fixture = mount({ scopeKind: "workspace", scopeId: "ws-1" });

    expect(
      normalizeText(
        byTestId(fixture, "credential-effective-JIRA_TOKEN")?.textContent
      )
    ).toBe("harness.credentials.source.workspaceOverride");
    expect(
      byTestId(fixture, "credential-effective-JIRA_TOKEN")?.getAttribute("data-source")
    ).toBe("workspace");
    expect(byTestId(fixture, "credential-remove-JIRA_TOKEN")).not.toBeNull();
    expect(api.credentials).toHaveBeenCalledWith({ workspaceId: "ws-1" });
  });

  it("renders the loading state while the scope queries are pending", () => {
    api.credentials.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(harnessRoot(fixture).textContent)).toContain(
      "harness.credentials.loading"
    );
  });

  it("renders the error state and retries the failed load", () => {
    api.credentials.mockReturnValue(
      throwError(() => ({ status: 500, error: "credentials-boom" }))
    );

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector(
      "[role='alert']"
    ) as HTMLElement;

    expect(normalizeText(alert?.textContent)).toContain("credentials-boom");
    expect(fixture.componentInstance.loading()).toBe(false);

    const callsBefore = api.credentials.mock.calls.length;
    (alert.querySelector("button") as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.credentials.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it("never renders the resolved secret value, only the reference token", () => {
    const binding = credentialBindingView({
      ...PROJECT_BINDING,
      secretRef: "secretRef:PROJ_GH",
    });
    const bindingWithResolvedValue = {
      ...binding,
      value: "plaintext-secret-value",
      secretValue: "ghp_rawtokenvalue",
    } as CredentialBindingView;
    const effectiveWithResolvedValue = {
      ...effective(bindingWithResolvedValue),
      resolvedSecret: "resolved-plaintext-secret",
    } as EffectiveCredentialBinding;

    respondWithScopes({ project: [bindingWithResolvedValue] });
    respondWithEffective({ GITHUB_TOKEN: effectiveWithResolvedValue });

    const fixture = mount();

    const text = normalizeText(harnessRoot(fixture).textContent);
    expect(text).toContain("secretRef:PROJ_GH");
    expect(text).not.toContain("plaintext-secret-value");
    expect(text).not.toContain("ghp_rawtokenvalue");
    expect(text).not.toContain("resolved-plaintext-secret");
  });

  it("has no WCAG A/AA axe violations for inherited bindings", async () => {
    respondWithScopes({
      workspace: [WORKSPACE_BINDING],
      organization: [ORG_BINDING],
    });
    respondWithEffective({
      JIRA_TOKEN: effective(WORKSPACE_BINDING),
      OPENAI_API_KEY: effective(ORG_BINDING),
    });

    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
