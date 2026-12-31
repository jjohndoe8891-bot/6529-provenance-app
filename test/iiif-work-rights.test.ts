import { expect, it } from "vitest";
import { buildIiif, type ProfilePayload } from "../src/iiif.js";
import { profileSubjectId } from "../src/subjectId.js";

const ref = (localId: string) => ({ record_type: "PRV_ENTITY", local_id: localId });
const record = (type: string, localId: string, kind: string, body: object, about?: string) => {
  const payload = {
    profile: "PRV_PROFILE_V1.3",
    record_type: type,
    kind,
    subject: { ns: "example", local_id: localId },
    ...(about ? { about: [{ role: "primary", ref: ref(about) }] } : {}),
    status: "active",
    visibility: "public",
    body,
  } as ProfilePayload;
  return { payload, subjectId: profileSubjectId("example", type, localId), version: 1 };
};
const content = {
  cid: "bafkone",
  sha256: "0x" + "00".repeat(32),
  bytes: 10,
  media_type: "image/png",
  canonicalization: "RAW_BYTES",
};
const IN_COPYRIGHT = "http://rightsstatements.org/vocab/InC/1.0/";
const catalog = [
  record("PRV_ENTITY", "MED", "digital_object", {
    label: { en: "Image" },
    media: [{ role: "derivative", content }],
  }),
  record("PRV_ENTITY", "WORK", "work", { label: { en: "Work" } }),
  record("PRV_RELATION", "REL", "documents", { source: ref("MED"), target: ref("WORK") }),
  record(
    "PRV_RIGHTS",
    "WORK/all",
    "copyright_status",
    { scope: "all_listed_uses", status: "in_copyright", licence: { name: "In Copyright", uri: IN_COPYRIGHT } },
    "WORK",
  ),
];
const protocol = (about: string) =>
  record(
    "PRV_RIGHTS",
    `${about}/access`,
    "cultural_protocol",
    {
      scope: "access",
      status: "community_protocol",
      protocol: { name: "A protocol", uri: "https://example.org/p" },
    },
    about,
  );

it.each([
  ["no cultural protocol", []],
  ["a cultural protocol on the work", [protocol("WORK")]],
  ["a cultural protocol on the image record", [protocol("MED")]],
])("takes the work's rights with %s", (_name, extra) => {
  const { manifests } = buildIiif([...catalog, ...extra], {
    baseUri: "https://example.org/iiif/",
    registry: "eip155:1:0x" + "11".repeat(20),
    imageSizes: new Map([["bafkone", { width: 1, height: 1 }]]),
  });
  expect(manifests[0]!.json.rights).toBe(IN_COPYRIGHT);
});
