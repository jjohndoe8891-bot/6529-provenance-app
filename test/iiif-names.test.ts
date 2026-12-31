import { expect, it } from "vitest";
import { buildIiif, type ProfilePayload } from "../src/iiif.js";
import { profileSubjectId } from "../src/subjectId.js";

const entity = (localId: string, kind: string, body: Record<string, unknown>) => {
  const payload: ProfilePayload = {
    profile: "PRV_PROFILE_V1.1",
    record_type: "PRV_ENTITY",
    kind,
    subject: { ns: "example", local_id: localId },
    status: "active",
    visibility: "public",
    body,
  };
  return { payload, subjectId: profileSubjectId("example", "PRV_ENTITY", localId), version: 1 };
};
const content = {
  cid: "bafkone",
  sha256: "0x" + "00".repeat(32),
  bytes: 10,
  media_type: "image/png",
  canonicalization: "RAW_BYTES",
};
const work = entity("W-1", "work", {
  label: { en: "A painting" },
  media: [{ role: "component", content }],
  created_by: ["A-1", "A-2"].map((id) => ({
    agent: { record_type: "PRV_ENTITY", local_id: id },
    role: "artist",
  })),
});
const ann = entity("A-1", "agent", { label: { en: "Ann" } });

const shown = (value: Record<string, string[]>, language: string) =>
  value[language] ?? value["none"] ?? Object.values(value)[0]!;

it.each([
  ["the same language", [ann, entity("A-2", "agent", { label: { en: "Ben" } })], "Ben (artist)"],
  ["another language", [ann, entity("A-2", "agent", { label: { ja: "甲" } })], "甲 (artist)"],
  ["no record in the build", [ann], "A-2 (artist)"],
])("shows both creators when the second has %s", (_name, agents, second) => {
  const { manifests } = buildIiif([work, ...agents], {
    baseUri: "https://example.org/iiif/",
    registry: "eip155:1:0x" + "11".repeat(20),
    imageSizes: new Map([["bafkone", { width: 1, height: 1 }]]),
  });
  const rows = manifests[0]!.json.metadata.filter((r) => r.label["en"]?.[0] === "Creator");
  expect(rows.flatMap((r) => shown(r.value, "en"))).toEqual(["Ann (artist)", second]);
});
