import { defineApp } from "omui/define";

// A domain in a script: a project's named colours as a design, so the outline and the properties edit them; its state is
// kept with the project.
export default defineApp({
  name: "palette",
  summary: "The project's named colours, checked on each other",
  version: "0.1.0",
  design: "meng.agent.design@1",
  catalogs: ["palette.ops.xdef.ts"],
  entry: "main.ts",
  needs: { apps: ["contrast@^0.1"] },
  starts: { operations: ["palette.*"], domains: ["palette"] },
  effects: ["read", "reversible"],
  budget: { time: "50ms", memory: "8MB" },
});
