import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword, signSessionToken, verifySessionToken } from "@/lib/auth/session";
import { escapeCsvCell, isKidsSafeRating, sanitizeRedirect, formatRuntime, formatTime } from "@/lib/utils";
import { queryTitles, editDistance } from "@/lib/data/store";

describe("Security Helpers & Password Hashing", () => {
  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("StrongPass!234");
    expect(hash).not.toContain("StrongPass");
    expect(verifyPassword("StrongPass!234", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);
  });

  it("signs and verifies HMAC session tokens and rejects tampering", () => {
    const tok = signSessionToken({ userId: "u1", email: "a@b.com", fullName: "Alice", role: "user", mode: "demo" });
    const verified = verifySessionToken(tok);
    expect(verified?.userId).toBe("u1");
    expect(verified?.role).toBe("user");
    expect(verifySessionToken(tok + "tampered")).toBeNull();
    expect(verifySessionToken("invalid.token")).toBeNull();
  });

  it("prevents open redirects and CSV formula injection", () => {
    expect(sanitizeRedirect("https://evil.example")).toBe("/");
    expect(sanitizeRedirect("//evil.example")).toBe("/");
    expect(sanitizeRedirect("/movies?genre=sci-fi")).toBe("/movies?genre=sci-fi");
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe("\"'=CMD|' /C calc'!A0\"");
  });

  it("enforces Kids Safe maturity filter (excludes NR and PG-13+)", () => {
    expect(isKidsSafeRating("G")).toBe(true);
    expect(isKidsSafeRating("PG")).toBe(true);
    expect(isKidsSafeRating("TV-G")).toBe(true);
    expect(isKidsSafeRating("TV-Y")).toBe(true);
    expect(isKidsSafeRating("PG-13")).toBe(false);
    expect(isKidsSafeRating("R")).toBe(false);
    expect(isKidsSafeRating("NR")).toBe(false);
  });

  it("formats runtimes and player timestamps cleanly", () => {
    expect(formatRuntime(124)).toBe("2h 4m");
    expect(formatRuntime(15)).toBe("15m");
    expect(formatTime(125)).toBe("2:05");
    expect(formatTime(3661)).toBe("1:01:01");
  });
});

describe("Catalogue Fuzzy Search & Filtering", () => {
  it("matches exact titles and handles typos via edit distance", () => {
    expect(editDistance("mubai", "mumbai")).toBe(1);
    const res = queryTitles({ q: "mubai" });
    expect(res.items.some((t) => t.id === "mumbai-monsoon-files")).toBe(true);
  });

  it("filters Kids-only catalogue strictly", () => {
    const res = queryTitles({ kidsOnly: true });
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items.every((t) => isKidsSafeRating(t.ageRating))).toBe(true);
  });
});
