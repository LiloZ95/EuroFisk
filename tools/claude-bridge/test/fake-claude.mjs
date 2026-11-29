#!/usr/bin/env node

const resumed = process.argv.includes("--resume");
const output = resumed
  ? "STATUS: succeeded\nSUMMARY: fake follow-up\nFILES_CHANGED: none\nTESTS: not run\nQUESTIONS: none\nNEXT_STEP: done"
  : "STATUS: succeeded\nSUMMARY: fake task\nFILES_CHANGED: none\nTESTS: not run\nQUESTIONS: none\nNEXT_STEP: done";

process.stdout.write(
  `${JSON.stringify({
    type: "result",
    subtype: "success",
    is_error: false,
    session_id: "fake-session",
    result: output,
  })}\n`,
);
