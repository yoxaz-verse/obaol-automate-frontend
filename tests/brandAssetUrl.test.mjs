import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBrandAssetUrl } from "../src/utils/brandAssetUrl.ts";

test("normalizes legacy company branding upload URLs through the frontend API proxy", () => {
  assert.equal(normalizeBrandAssetUrl("/v1/web/upload/logo-id"), "/api/v1/web/upload/logo-id");
  assert.equal(normalizeBrandAssetUrl("v1/web/upload/banner-id"), "/api/v1/web/upload/banner-id");
});

test("preserves supported branding image sources", () => {
  const sources = [
    "/api/v1/web/upload/logo-id",
    "https://cdn.example.com/logo.png",
    "http://cdn.example.com/logo.png",
    "blob:https://app.example.com/local-preview",
    "data:image/png;base64,abc",
    "/images/company-logo.png",
  ];

  for (const source of sources) assert.equal(normalizeBrandAssetUrl(source), source);
});

test("trims branding URLs and treats missing values as empty", () => {
  assert.equal(normalizeBrandAssetUrl("  /v1/web/upload/logo-id  "), "/api/v1/web/upload/logo-id");
  assert.equal(normalizeBrandAssetUrl(""), "");
  assert.equal(normalizeBrandAssetUrl(null), "");
  assert.equal(normalizeBrandAssetUrl(undefined), "");
});
