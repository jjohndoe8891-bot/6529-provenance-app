import { expect, it } from "vitest";
import { recordFromFile } from "../src/recordsImport.js";

it.each([
  ["a closing # after a space", "# The Title #\n", "The Title"],
  ["a # in the last word", "# Prelude in C#\n", "Prelude in C#"],
  ["an empty heading", "#\n\nFirst paragraph.\n", "doc.md"],
  ["a comment in a code block", "