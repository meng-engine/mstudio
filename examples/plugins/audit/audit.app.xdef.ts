import { defineApp } from "omui/define";

// A view for whoever reviews (the role `reviewer`): what is likely wrong in an animation document, each finding with its
// node, pressed to select it. It reads and changes nothing but the selection.
export default defineApp({
  name: "audit",
  summary: "What is likely wrong in an animation document",
  version: "0.1.0",
  catalogs: ["audit.ops.xdef.ts"],
  entry: "main.ts",
  places: { studio: { editors: [{ id: "audit", opens: ["document"], view: "ui/audit.view.xdef.ts" }] } },
  starts: { kinds: ["document"], operations: ["audit.*"] },
  needs: { apps: ["hanim.documents@^0.1", "contrast@^0.1"] },
  effects: ["read", "reversible"],
  budget: { time: "200ms", memory: "16MB" },
});
