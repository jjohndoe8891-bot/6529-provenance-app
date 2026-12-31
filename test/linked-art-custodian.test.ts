import { expect, it } from "vitest";
import { loadStandardsChecks } from "../scripts/standards-schemas.mjs";
import { exportLinkedArt, profileSubjectId, type ProfilePayload } from "../src/linkedArt/index.js";

const REGISTRY = "eip155:1:0x" + "11".repeat(20);
const ref = (localId: string) => ({ record_type: "PRV_ENTITY", local_id: localId });
const record = (type: string, localId: string, kind: string, body: object) => ({
  registry: REGISTRY,
  subjectId: profileSubjectId("example.org", type, localId),
  version: 1,
  payload: {
    profile: "PRV_PROFILE_V1.2",
    record_type: type,
    kind,
    subject: { ns: "example.org", local_id: localId },
    effective_at: "2026-11-23T00:00:00Z",
    revision: { reason: "initial" },
    status: "active",
    assertion: { mode: "asserted" },
    lang: "en",
    visibility: "public",
    body,
  } as unknown as ProfilePayload,
});

it.each([
  ["object", "agent"],
  ["object", "group"],
  ["object", "place"],
  ["object", "collection"],
  ["set", "place"],
])("writes a valid document for a held %s when the holder is a %s", async (held, holder) => {
  const checks = await loadStandardsChecks();
  const { documents } = exportLinkedArt(
    [
      record("PRV_ENTITY", "HELD", held, { label: { en: "Held" } }),
      record("PRV_ENTITY", "HOLDER", holder, { label: { en: "Holder" } }),
      record("PRV_RELATION", "REL", "held_by", { source: ref("HELD"), target: ref("HOLDER") }),
    ],
    { baseUri: "https://example.org/linked-art/", contentUrl: (cid) => `https://example.org/ipfs/${cid}` },
  );
  expect(checks.checkLinkedArt(documents.find((d) => d["_label"] === "Held")!)).toEqual([]);
}, 60_000);
