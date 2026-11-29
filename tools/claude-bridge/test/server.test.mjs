import assert from "node:assert/strict";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { chmod, rm } from "node:fs/promises";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const bridgeDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(bridgeDir, "../..", "..");
const serverPath = path.join(bridgeDir, "..", "server.mjs");
const fakeClaudePath = path.join(bridgeDir, "fake-claude.mjs");
const testStateDirectory = ".agent-bridge-test";

function startServer({ fakeClaude = false } = {}) {
  const child = spawn(process.execPath, [serverPath], {
    cwd: projectRoot,
    env: {
      ...process.env,
      CLAUDE_BRIDGE_ROOT: projectRoot,
      CLAUDE_BRIDGE_STATE_DIR: testStateDirectory,
      ...(fakeClaude ? { CLAUDE_CODE_BIN: fakeClaudePath } : {}),
    },
    stdio: ["pipe", "pipe", "pipe"],
  });
  let buffer = "";
  const pending = new Map();
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    buffer += chunk;
    let newline;
    while ((newline = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (!line) continue;
      const message = JSON.parse(line);
      if (message.id != null && pending.has(message.id)) {
        pending.get(message.id)(message);
        pending.delete(message.id);
      }
    }
  });
  const request = (id, method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set(id, resolve);
      child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
      setTimeout(() => {
        if (pending.delete(id)) reject(new Error(`Timed out waiting for ${method}`));
      }, 5000).unref();
    });
  const stop = async () => {
    child.kill("SIGTERM");
    await once(child, "close").catch(() => {});
  };
  return { child, request, stop };
}

test("exposes the bridge MCP tools and resolves Claude Code", async () => {
  const server = startServer();
  try {
    const initialized = await server.request(1, "initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "bridge-test", version: "1.0.0" },
    });
    assert.equal(initialized.result.serverInfo.name, "eurofisk-claude-bridge");
    server.child.stdin.write(
      `${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} })}\n`,
    );

    const tools = await server.request(2, "tools/list");
    const names = tools.result.tools.map((tool) => tool.name);
    assert.deepEqual(names, [
      "claude_start_task",
      "claude_wait_task",
      "claude_read_task",
      "claude_send_message",
      "claude_list_tasks",
      "claude_cancel_task",
      "claude_bridge_status",
    ]);

    const status = await server.request(3, "tools/call", {
      name: "claude_bridge_status",
      arguments: {},
    });
    const statusData = JSON.parse(status.result.content[0].text);
    assert.equal(statusData.projectRoot, projectRoot);
    assert.equal(statusData.claudeBinaryExists, true);

    const packageJson = JSON.parse(
      await readFile(path.join(bridgeDir, "..", "package.json"), "utf8"),
    );
    assert.equal(packageJson.type, "module");
  } finally {
    await server.stop();
  }
});

test("starts a task and resumes a Claude session through the bridge", async () => {
  await chmod(fakeClaudePath, 0o755);
  const server = startServer({ fakeClaude: true });
  try {
    await server.request(10, "initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "bridge-test", version: "1.0.0" },
    });
    server.child.stdin.write(
      `${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} })}\n`,
    );
    const started = await server.request(11, "tools/call", {
      name: "claude_start_task",
      arguments: {
        task_id: "fake-task",
        prompt: "Review the homepage.",
        mode: "read_only",
      },
    });
    const startedData = JSON.parse(started.result.content[0].text);
    assert.equal(startedData.task.id, "fake-task");

    const waited = await server.request(12, "tools/call", {
      name: "claude_wait_task",
      arguments: { task_id: "fake-task", timeout_seconds: 10 },
    });
    const waitedData = JSON.parse(waited.result.content[0].text);
    assert.equal(waitedData.task.status, "succeeded");
    assert.equal(waitedData.task.sessionId, "fake-session");
    assert.match(waitedData.task.resultText, /STATUS: succeeded/);

    const continued = await server.request(13, "tools/call", {
      name: "claude_send_message",
      arguments: { task_id: "fake-task", message: "Now summarize the result." },
    });
    const continuedData = JSON.parse(continued.result.content[0].text);
    assert.equal(continuedData.task.followUps, 1);
    const followUp = await server.request(14, "tools/call", {
      name: "claude_wait_task",
      arguments: { task_id: "fake-task", timeout_seconds: 10 },
    });
    const followUpData = JSON.parse(followUp.result.content[0].text);
    assert.equal(followUpData.task.status, "succeeded");
    assert.match(followUpData.task.resultText, /SUMMARY: fake follow-up/);
  } finally {
    await server.stop();
    await rm(path.join(projectRoot, testStateDirectory), {
      recursive: true,
      force: true,
    });
  }
});
