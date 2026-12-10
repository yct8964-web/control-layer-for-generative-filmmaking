#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { checkShot } from "./check.mjs";

const usage = "Usage: node cli.mjs SHOT.json PROVIDER.json\nExit 0 ready, 1 review/blocked, 2 invalid input.";
const args = process.argv.slice(2);
if (args.length === 1 && ["-h", "--help"].includes(args[0])) console.log(usage);
else {
  try {
    if (args.length !== 2) throw new Error(usage);
    const [shot, provider] = args.map(p => JSON.parse(readFileSync(p, "utf8")));
    const report = checkShot(shot, provider);
    console.log(JSON.stringify(report, null, 2));
    process.exitCode = report.status === "ready" ? 0 : 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
