import { landAusZeitzone } from "../logik/land";

test("Land wird nur für DACH-Zeitzonen vorgeschlagen", () => {
  expect(landAusZeitzone("Europe/Zurich")).toBe("CH");
  expect(landAusZeitzone("Europe/Berlin")).toBe("DE");
  expect(landAusZeitzone("Europe/Vienna")).toBe("AT");
  expect(landAusZeitzone("Europe/Paris")).toBeNull();
  expect(landAusZeitzone(undefined)).toBeNull();
});
