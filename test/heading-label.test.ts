import { expect, it } from "vitest";
import { recordFromFile } from "../src/recordsImport.js";

it.each([
  ["a closing # after a space", "# The Title #\n", "The Title"],
  ["a # in the last word", "# Prelude in C#\n", "Prelude in C#"],
  ["an empty heading", "#\n\nFirst paragraph.\n", "doc.md"],
  ["a comment in a code block", "```sh\n# install first\n```\n\n# The Title\n", "The Title"],
])("labels a file with %s", (_name, text, label) => {
  const { input } = recordFromFile("doc.md", new TextEncoder().encode(text), {
    recordType: "PUBLIC_DOCUMENT",
    schema: "PUBLIC_DOCUMENT_V1",
    canonicalization: "RAW_BYTES",
    algorithm: 2,
    subjectTemplate: "x:{name}",
    effectiveAt: 1n,
    label: "heading",
  });
  expect(input.label).toBe(label);
});
