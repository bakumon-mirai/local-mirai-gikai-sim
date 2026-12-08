import { describe, expect, it } from "vitest";
import { getLayoutPresetConfig } from "./presets";

describe("getLayoutPresetConfig", () => {
  it("bills-tier2 は議案中心の構成を返し、自治体属性を含まない", () => {
    const config = getLayoutPresetConfig("bills-tier2");
    expect(config.homeLayout).toBe("bills");
    expect(config.stanceGranularity).toBe("faction");
    expect(config.features.bills).toBe(true);
    expect(config.features.committeeMinutes).toBe(false);
    expect(config.features.pressConferences).toBe(false);
    expect("municipalityKey" in config).toBe(false);
    expect("hasDistricts" in config).toBe(false);
  });

  it("archive-full は議事録中心のフル構成を返し、自治体属性を含まない", () => {
    const config = getLayoutPresetConfig("archive-full");
    expect(config.homeLayout).toBe("archive");
    expect(config.stanceGranularity).toBe("faction");
    expect(config.features.committeeMinutes).toBe(true);
    expect(config.features.pressConferences).toBe(true);
    expect(config.features.aiChat).toBe(false);
    expect("municipalityKey" in config).toBe(false);
    expect("hasDistricts" in config).toBe(false);
  });

  it("archive-town は議事録中心のシンプル構成を返し、自治体属性を含まない", () => {
    const config = getLayoutPresetConfig("archive-town");
    expect(config.homeLayout).toBe("archive");
    expect(config.stanceGranularity).toBe("none");
    expect(config.features.showFactionStances).toBe(false);
    expect(config.features.committeeMinutes).toBe(false);
    expect(config.features.pressConferences).toBe(false);
    expect("municipalityKey" in config).toBe(false);
    expect("hasDistricts" in config).toBe(false);
  });
});
