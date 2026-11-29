import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(
  process.env.CLAUDE_BRIDGE_ROOT || process.cwd(),
);
const stateRoot = path.resolve(
  projectRoot,
  process.env.CLAUDE_BRIDGE_STATE_DIR || ".agent-bridge",
);
const tasksRoot = path.join(stateRoot, "tasks");
const resultsRoot = path.join(stateRoot, "results");
const logsRoot = path.join(stateRoot, "logs");
const claudeOverride = process.env.CLAUDE_CODE_BIN;

const tasks = new Map();
let sharedWriteTaskId = null;
let claudeBinary;

const terminalStatuses = new Set(["succeeded", "failed", "cancelled"]);

function log(message, details) {
  const suffix = details ? ` ${JSON.stringify(details)}` : "";
  process.stderr.write(`[claude-bridge] ${message}${suffix}\n`);
}

function jsonText(value) {
  return JSON.stringify(value, null, 2);
}

function result(value, isError = false) {
  return {
    content: [{ type: "text", text: jsonText(value) }],
    structuredContent: value,
    ...(isError ? { isError: true } : {}),
  };
}

function fail(message, details = {}) {
  return result({ error: message, ...details }, true);
}

function safeTaskId(value) {
  return String(value || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function assertTaskId(value) {
  const taskId = safeTaskId(value);
  if (!taskId) throw new Error("task_id is required");
  return taskId;
}

function resolveWorkingDirectory(workingDirectory) {
  const candidate = path.resolve(projectRoot, workingDirectory || ".");
  const relative = path.relative(projectRoot, candidate);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("working_directory must stay inside the configured project root");
  }
  return candidate;
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function isExecutable(filePath) {
  try {
    await fs.access(filePath, 1);
    return true;
  } catch {
    return false;
  }
}

async function findClaudeBinary() {
  if (claudeOverride) return claudeOverride;

  for (const directory of (process.env.PATH || "").split(path.delimiter)) {
    if (!directory) continue;
    const candidate = path.join(directory, "claude");
    if (await isExecutable(candidate)) return candidate;
  }

  const bundledRoot = path.join(
    process.env.HOME || "",
    "Library/Application Support/Claude/claude-code",
  );
  try {
    const versions = await fs.readdir(bundledRoot, { withFileTypes: true });
    const candidates = [];
    for (const version of versions.filter((entry) => entry.isDirectory())) {
      const versionRoot = path.join(bundledRoot, version.name);
      const builds = await fs.readdir(versionRoot, { withFileTypes: true });
      for (const build of builds.filter((entry) => entry.isDirectory())) {
        candidates.push(
          path.join(
            versionRoot,
            build.name,
            "claude.app/Contents/MacOS/claude",
          ),
        );
      }
    }
    for (const candidate of candidates.reverse()) {
      if (await isExecutable(candidate)) return candidate;
    }
  } catch {
    // Fall through to a clear error from the first task invocation.
  }

  return "claude";
}

async function ensureState() {
  await Promise.all([
    fs.mkdir(tasksRoot, { recursive: true }),
    fs.mkdir(resultsRoot, { recursive: true }),
    fs.mkdir(logsRoot, { recursive: true }),
  ]);
}

function taskPath(taskId) {
  return path.join(tasksRoot, `${taskId}.json`);
}

function resultPath(taskId) {
  return path.join(resultsRoot, `${taskId}.json`);
}

function logPath(taskId) {
  return path.join(logsRoot, `${taskId}.log`);
}

async function persistTask(task) {
  await fs.writeFile(taskPath(task.id), `${jsonText(task)}\n`, "utf8");
}

async function readPersistedTask(taskId) {
  try {
    return JSON.parse(await fs.readFile(taskPath(taskId), "utf8"));
  } catch {
    return null;
  }
}

async function loadTask(taskId) {
  if (tasks.has(taskId)) return tasks.get(taskId);
  const task = await readPersistedTask(taskId);
  if (task) tasks.set(taskId, task);
  return task;
}

async function gitStatus(cwd) {
  return new Promise((resolve) => {
    const child = spawn("git", ["status", "--short"], {
      cwd,
      stdio: ["ignore", "pipe", "ignore"],
    });
    let stdout = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.on("error", () => resolve(""));
    child.on("close", () => resolve(stdout.trim()));
  });
}

function parseClaudeOutput(stdout) {
  const text = stdout.trim();
  if (!text) return { resultText: "" };
  try {
    const parsed = JSON.parse(text);
    return {
      resultText:
        typeof parsed.result === "string"
          ? parsed.result
          : parsed.result
            ? jsonText(parsed.result)
            : text,
      sessionId: parsed.session_id || parsed.sessionId,
      raw: parsed,
    };
  } catch {
    const lines = text.split("\n").reverse();
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line);
        return {
          resultText:
            typeof parsed.result === "string"
              ? parsed.result
              : parsed.result
                ? jsonText(parsed.result)
                : line,
          sessionId: parsed.session_id || parsed.sessionId,
          raw: parsed,
        };
      } catch {
        // Continue looking for the final JSON event.
      }
    }
    return { resultText: text };
  }
}

function buildPrompt(task, prompt) {
  return [
    "You are the Claude Code worker in a local Codex–Claude collaboration.",
    `Task ID: ${task.id}`,
    `Working directory: ${task.workingDirectory}`,
    `Collaboration mode: ${task.mode}`,
    "",
    "Work only within the requested scope. Do not modify .agent-bridge runtime files.",
    "At the end, return a concise handoff using these headings:",
    "STATUS, SUMMARY, FILES_CHANGED, TESTS, QUESTIONS, NEXT_STEP.",
    "Mention any uncertainty instead of guessing. If you changed files, list their paths.",
    "",
    prompt,
  ].join("\n");
}

function buildClaudeArgs(task, prompt, resumeSessionId) {
  const args = ["-p", prompt, "--output-format", "json", "--permission-prompts", "none"];
  if (resumeSessionId) args.push("--resume", resumeSessionId);
  if (task.mode === "read_only") args.push("--permission-mode", "plan");
  else args.push("--permission-mode", "acceptEdits");
  if (task.agent) args.push("--agent", task.agent);
  if (task.model) args.push("--model", task.model);
  if (task.maxBudgetUsd != null) {
    args.push("--max-budget-usd", String(task.maxBudgetUsd));
  }
  if (task.chrome) args.push("--chrome");
  return args;
}

async function runClaude(task, prompt, resumeSessionId = null) {
  const cwd = task.workingDirectory;
  const startedAt = new Date().toISOString();
  const logFile = await fs.open(logPath(task.id), "a");
  const args = buildClaudeArgs(task, buildPrompt(task, prompt), resumeSessionId);
  task.status = "running";
  task.startedAt = task.startedAt || startedAt;
  task.updatedAt = startedAt;
  task.command = claudeBinary;
      task.commandArgs = args.map((value) =>
        value === buildPrompt(task, prompt) ? "<prompt omitted>" : value,
      );
  await persistTask(task);

  log("starting Claude task", { taskId: task.id, cwd, mode: task.mode });

  await new Promise((resolve) => {
    const child = spawn(claudeBinary, args, {
      cwd,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    task.pid = child.pid;
    task.process = child;

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
      void logFile.write(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
      void logFile.write(chunk);
    });
    child.on("error", (error) => {
      stderr += `${error.message}\n`;
    });
    child.on("close", async (code, signal) => {
      task.pid = null;
      task.process = undefined;
      task.exitCode = code;
      task.signal = signal;
      const parsed = parseClaudeOutput(stdout);
      if (parsed.sessionId) task.sessionId = parsed.sessionId;
      task.resultText = parsed.resultText;
      task.stderr = stderr.trim().slice(-4000);
      task.finishedAt = new Date().toISOString();
      task.updatedAt = task.finishedAt;
      task.status = task.cancelRequested
        ? "cancelled"
        : code === 0 && !parsed.raw?.is_error
          ? "succeeded"
          : "failed";
      if (parsed.raw?.is_error && !task.error) {
        task.error = Array.isArray(parsed.raw.errors)
          ? parsed.raw.errors.join("; ")
          : parsed.raw.subtype || "Claude returned an error";
      }
      task.gitStatus = await gitStatus(cwd);
      await fs.writeFile(resultPath(task.id), `${jsonText({
        taskId: task.id,
        status: task.status,
        sessionId: task.sessionId || null,
        resultText: task.resultText || "",
        stderr: task.stderr || "",
        gitStatus: task.gitStatus || "",
        finishedAt: task.finishedAt,
      })}\n`, "utf8");
      await persistTask(task);
      if (sharedWriteTaskId === task.id) sharedWriteTaskId = null;
      await logFile.close();
      log("Claude task finished", {
        taskId: task.id,
        status: task.status,
        exitCode: code,
      });
      resolve();
    });
  });
}

function publicTask(task) {
  if (!task) return null;
  const { process: _process, rawResult: _rawResult, ...safe } = task;
  return safe;
}

async function startTask({
  task_id: taskId,
  prompt,
  mode = "read_only",
  working_directory: workingDirectory = ".",
  agent,
  model,
  max_budget_usd: maxBudgetUsd,
  chrome = false,
  resumeSessionId = null,
}) {
  if (!prompt || !prompt.trim()) throw new Error("prompt is required");
  if (!["read_only", "shared_write", "worktree"].includes(mode)) {
    throw new Error("mode must be read_only, shared_write, or worktree");
  }
  if (mode !== "read_only" && sharedWriteTaskId) {
    const active = await loadTask(sharedWriteTaskId);
    if (active && !terminalStatuses.has(active.status)) {
      throw new Error(`A write task is already active: ${sharedWriteTaskId}`);
    }
    sharedWriteTaskId = null;
  }

  const id = safeTaskId(taskId) || `claude-${Date.now()}-${randomUUID().slice(0, 8)}`;
  if (await exists(taskPath(id))) throw new Error(`Task already exists: ${id}`);
  const cwd = resolveWorkingDirectory(workingDirectory);
  if (!(await exists(cwd))) throw new Error(`Working directory does not exist: ${cwd}`);

  const task = {
    id,
    prompt,
    mode,
    workingDirectory: cwd,
    agent: agent || null,
    model: model || null,
    maxBudgetUsd: maxBudgetUsd ?? null,
    chrome: Boolean(chrome),
    status: "queued",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    sessionId: resumeSessionId || null,
    gitStatusBefore: await gitStatus(cwd),
  };
  tasks.set(id, task);
  await persistTask(task);
  if (mode !== "read_only") sharedWriteTaskId = id;
  void runClaude(task, prompt, resumeSessionId).catch(async (error) => {
    task.status = "failed";
    task.error = error.message;
    task.finishedAt = new Date().toISOString();
    task.updatedAt = task.finishedAt;
    if (sharedWriteTaskId === id) sharedWriteTaskId = null;
    await persistTask(task);
    log("Claude task failed to start", { taskId: id, error: error.message });
  });
  return task;
}

async function waitForTask(taskId, timeoutSeconds = 0) {
  const deadline = timeoutSeconds
    ? Date.now() + Math.max(0, timeoutSeconds) * 1000
    : Date.now();
  let task = await loadTask(taskId);
  if (!task) throw new Error(`Unknown task: ${taskId}`);
  while (!terminalStatuses.has(task.status) && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    task = (await loadTask(taskId)) || task;
  }
  return task;
}

const server = new McpServer({
  name: "eurofisk-claude-bridge",
  version: "1.0.0",
});

server.registerTool(
  "claude_start_task",
  {
    title: "Start Claude Code task",
    description:
      "Start a local Claude Code worker task. Use read_only for investigation, shared_write for serialized edits in the current project, or worktree for a caller-provided worktree. The tool returns immediately with a task ID.",
    inputSchema: {
      task_id: z.string().optional().describe("Stable ID for this task."),
      prompt: z.string().min(1).describe("The task Claude Code should perform."),
      mode: z.enum(["read_only", "shared_write", "worktree"]).optional(),
      working_directory: z
        .string()
        .optional()
        .describe("Project-relative directory; it must stay inside the project root."),
      agent: z.string().optional().describe("Optional Claude Code agent name."),
      model: z.string().optional(),
      max_budget_usd: z.number().positive().optional(),
      chrome: z
        .boolean()
        .optional()
        .describe("Enable Claude in Chrome for this task; requires local approval."),
    },
  },
  async (input) => {
    try {
      const task = await startTask(input);
      return result({
        task: publicTask(task),
        message: "Task started. Use claude_wait_task or claude_read_task for the handoff.",
      });
    } catch (error) {
      return fail(error.message);
    }
  },
);

server.registerTool(
  "claude_wait_task",
  {
    title: "Wait for Claude Code task",
    description: "Wait for a local Claude Code task to finish and return its handoff.",
    inputSchema: {
      task_id: z.string().min(1),
      timeout_seconds: z.number().min(0).max(1800).optional(),
    },
  },
  async ({ task_id, timeout_seconds = 1800 }) => {
    try {
      const task = await waitForTask(assertTaskId(task_id), timeout_seconds);
      return result({ task: publicTask(task) });
    } catch (error) {
      return fail(error.message);
    }
  },
);

server.registerTool(
  "claude_read_task",
  {
    title: "Read Claude Code task",
    description: "Read the current status or completed handoff for a Claude Code task.",
    inputSchema: { task_id: z.string().min(1) },
  },
  async ({ task_id }) => {
    try {
      const task = await loadTask(assertTaskId(task_id));
      if (!task) return fail(`Unknown task: ${task_id}`);
      return result({ task: publicTask(task) });
    } catch (error) {
      return fail(error.message);
    }
  },
);

server.registerTool(
  "claude_send_message",
  {
    title: "Continue Claude Code task",
    description:
      "Continue a completed Claude Code session with a follow-up message. The session ID is preserved so Claude can discuss its prior result.",
    inputSchema: {
      task_id: z.string().min(1),
      message: z.string().min(1),
    },
  },
  async ({ task_id, message }) => {
    try {
      const task = await loadTask(assertTaskId(task_id));
      if (!task) return fail(`Unknown task: ${task_id}`);
      if (!terminalStatuses.has(task.status)) {
        return fail("The task is still running; wait for it before sending a follow-up.");
      }
      if (!task.sessionId) {
        return fail("Claude did not return a resumable session ID for this task.");
      }
      if (task.mode !== "read_only" && sharedWriteTaskId) {
        return fail(`A write task is already active: ${sharedWriteTaskId}`);
      }
      task.status = "queued";
      task.cancelRequested = false;
      task.updatedAt = new Date().toISOString();
      task.followUps = (task.followUps || 0) + 1;
      await persistTask(task);
      if (task.mode !== "read_only") sharedWriteTaskId = task.id;
      void runClaude(task, message, task.sessionId).catch(async (error) => {
        task.status = "failed";
        task.error = error.message;
        task.finishedAt = new Date().toISOString();
        task.updatedAt = task.finishedAt;
        if (sharedWriteTaskId === task.id) sharedWriteTaskId = null;
        await persistTask(task);
        log("Claude follow-up failed to start", {
          taskId: task.id,
          error: error.message,
        });
      });
      return result({
        task: publicTask(task),
        message: "Follow-up queued on the existing Claude session.",
      });
    } catch (error) {
      return fail(error.message);
    }
  },
);

server.registerTool(
  "claude_list_tasks",
  {
    title: "List Claude Code tasks",
    description: "List recent local Claude Code tasks and their statuses.",
    inputSchema: { include_finished: z.boolean().optional() },
  },
  async ({ include_finished = true }) => {
    try {
      await ensureState();
      const entries = await fs.readdir(tasksRoot);
      const records = [];
      for (const entry of entries.filter((name) => name.endsWith(".json"))) {
        const task = await readPersistedTask(entry.slice(0, -5));
        if (task && (include_finished || !terminalStatuses.has(task.status))) {
          records.push(publicTask(task));
        }
      }
      records.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return result({ tasks: records });
    } catch (error) {
      return fail(error.message);
    }
  },
);

server.registerTool(
  "claude_cancel_task",
  {
    title: "Cancel Claude Code task",
    description: "Stop a running local Claude Code task and preserve its log.",
    inputSchema: { task_id: z.string().min(1) },
  },
  async ({ task_id }) => {
    try {
      const task = await loadTask(assertTaskId(task_id));
      if (!task) return fail(`Unknown task: ${task_id}`);
      if (task.process && !terminalStatuses.has(task.status)) {
        task.cancelRequested = true;
        task.process.kill("SIGTERM");
        task.status = "cancelled";
        task.updatedAt = new Date().toISOString();
        await persistTask(task);
        if (sharedWriteTaskId === task.id) sharedWriteTaskId = null;
      }
      return result({ task: publicTask(task) });
    } catch (error) {
      return fail(error.message);
    }
  },
);

server.registerTool(
  "claude_bridge_status",
  {
    title: "Check Claude bridge",
    description: "Check the project root, Claude Code executable, and active write lock.",
    inputSchema: {},
  },
  async () => {
    try {
      await ensureState();
      return result({
        projectRoot,
        stateRoot,
        claudeBinary,
        claudeBinaryExists: await exists(claudeBinary),
        activeWriteTask: sharedWriteTaskId,
      });
    } catch (error) {
      return fail(error.message);
    }
  },
);

await ensureState();
claudeBinary = await findClaudeBinary();
log("bridge ready", { projectRoot, claudeBinary });
const transport = new StdioServerTransport();
await server.connect(transport);
