import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";

import { HARNESS_UI_API_BASE, HarnessUiApi } from "./harness-api.service";
import type { BoardIntakeResult } from "./types";

/**
 * SAA-3925 regression coverage for SAA-3923.
 *
 * The board Intake action used to issue an unscoped request, which the backend
 * forwarded as an unbounded JQL and Jira rejected with HTTP 400. The API now
 * carries the selected board project as a `projectId` query param so the intake
 * request stays bounded; these specs pin that contract.
 */
describe("HarnessUiApi.boardIntake", () => {
  let api: HarnessUiApi;
  let httpMock: HttpTestingController;

  const RESULT: BoardIntakeResult = {
    sourceId: "jira",
    imported: [],
    skipped: 0,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: HARNESS_UI_API_BASE, useValue: "" },
      ],
    });
    api = TestBed.inject(HarnessUiApi);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it("sends the project scope as a projectId query param", () => {
    api.boardIntake("jira", "proj-42").subscribe();

    const req = httpMock.expectOne(
      (request) => request.url === "/board/intake/jira"
    );

    expect(req.request.method).toBe("POST");
    expect(req.request.params.get("projectId")).toBe("proj-42");
    expect(req.request.urlWithParams).toBe(
      "/board/intake/jira?projectId=proj-42"
    );
    expect(req.request.body).toEqual({});

    req.flush(RESULT);
  });

  it("omits the projectId query param when no scope is given", () => {
    api.boardIntake("jira").subscribe();

    const req = httpMock.expectOne(
      (request) => request.url === "/board/intake/jira"
    );

    expect(req.request.method).toBe("POST");
    expect(req.request.params.has("projectId")).toBe(false);
    expect(req.request.urlWithParams).toBe("/board/intake/jira");
    expect(req.request.body).toEqual({});

    req.flush(RESULT);
  });
});
