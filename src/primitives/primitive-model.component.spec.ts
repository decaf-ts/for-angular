import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TranslateService } from "@ngx-translate/core";
import { model } from "@decaf-ts/decorator-validation";
import { PrimitiveModelComponent } from "./primitive-model.component";

/** Fixture with no decorated UI properties: renders the empty state. */
@model()
class EmptyPrimitiveModel {
  constructor(args: Partial<EmptyPrimitiveModel> = {}) {
    Object.assign(this, args);
  }
}

function emptyText(
  fixture: ComponentFixture<PrimitiveModelComponent>
): string {
  const node = (fixture.nativeElement as HTMLElement).querySelector(
    ".dcf-primitive-text__value"
  );
  return node?.textContent?.trim() ?? "";
}

describe("PrimitiveModelComponent", () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders the English fallback empty-state label without a translate service", () => {
    TestBed.configureTestingModule({ imports: [PrimitiveModelComponent] });
    const fixture = TestBed.createComponent(PrimitiveModelComponent);
    fixture.componentRef.setInput("model", new EmptyPrimitiveModel({}));
    fixture.detectChanges();

    expect(emptyText(fixture)).toBe("No UI properties");
  });

  it("resolves the empty-state label through the translate service when provided", () => {
    TestBed.configureTestingModule({
      imports: [PrimitiveModelComponent],
      providers: [
        {
          provide: TranslateService,
          useValue: {
            instant: (key: string) =>
              key === "primitives.noUiProperties"
                ? "Sem propriedades de UI"
                : key,
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(PrimitiveModelComponent);
    fixture.componentRef.setInput("model", new EmptyPrimitiveModel({}));
    fixture.detectChanges();

    expect(emptyText(fixture)).toBe("Sem propriedades de UI");
  });
});
