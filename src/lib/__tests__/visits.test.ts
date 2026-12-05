import { describe, expect, it } from "vitest";
import {
  cleanCountry,
  cleanPath,
  cleanPlace,
  deviceFromUserAgent,
  isBot,
  referrerHost,
} from "../../../supabase/functions/track-visit/classify";
import { countryFlag, fillDays } from "@/lib/visits";

describe("isBot", () => {
  it("flags crawlers, previews and empty agents", () => {
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isBot("curl/8.4.0")).toBe(true);
    expect(isBot("")).toBe(true);
  });
  it("lets real browsers through", () => {
    expect(isBot("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15")).toBe(false);
  });
});

describe("deviceFromUserAgent", () => {
  it("classifies phones, tablets and desktops", () => {
    expect(deviceFromUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148")).toBe("mobile");
    expect(deviceFromUserAgent("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe("tablet");
    expect(deviceFromUserAgent("Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari")).toBe("mobile");
    expect(deviceFromUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
  });
});

describe("cleanPath", () => {
  it("keeps plain paths and drops query and hash", () => {
    expect(cleanPath("/blog/post/?id=abc#x")).toBe("/blog/post/");
  });
  it("rejects admin, protocol-relative and junk paths", () => {
    expect(cleanPath("/admin")).toBeNull();
    expect(cleanPath("/admin/login")).toBeNull();
    expect(cleanPath("//evil.com")).toBeNull();
    expect(cleanPath("blog")).toBeNull();
    expect(cleanPath(42)).toBeNull();
  });
});

describe("referrerHost", () => {
  it("reduces to a hostname and ignores the site itself", () => {
    expect(referrerHost("https://www.google.com/search?q=x", "chanchalverma.dev")).toBe("google.com");
    expect(referrerHost("https://chanchalverma.dev/blog", "chanchalverma.dev")).toBeNull();
    expect(referrerHost("not a url", "chanchalverma.dev")).toBeNull();
    expect(referrerHost("", "chanchalverma.dev")).toBeNull();
  });
});

describe("cleanCountry / cleanPlace", () => {
  it("accepts real country codes only", () => {
    expect(cleanCountry("ae")).toBe("AE");
    expect(cleanCountry("XX")).toBeNull();
    expect(cleanCountry("T1")).toBeNull();
    expect(cleanCountry(null)).toBeNull();
  });
  it("decodes and trims place names", () => {
    expect(cleanPlace("Abu%20Dhabi")).toBe("Abu Dhabi");
    expect(cleanPlace("")).toBeNull();
  });
});

describe("fillDays", () => {
  it("returns a continuous series with zeros for quiet days", () => {
    const out = fillDays([{ day: "2026-12-03", visits: 4 }], 3, new Date("2026-12-04T10:00:00Z"));
    expect(out).toEqual([
      { day: "2026-12-02", visits: 0 },
      { day: "2026-12-03", visits: 4 },
      { day: "2026-12-04", visits: 0 },
    ]);
  });
});

describe("countryFlag", () => {
  it("maps codes to flag emoji", () => {
    expect(countryFlag("AE")).toBe("🇦🇪");
    expect(countryFlag(null)).toBe("🌐");
  });
});
