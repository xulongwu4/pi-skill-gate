/**
 * The session_start skill scan must not load extensions: loading them runs
 * every extension factory a second time, outside any session.
 */
import { describe, it, expect, vi } from "vitest";

const loaderOptions: unknown[] = [];

vi.mock("@earendil-works/pi-coding-agent", () => ({
  copyToClipboard: vi.fn(),
  getAgentDir: () => "/nonexistent-agent-dir",
  DefaultResourceLoader: class {
    constructor(options: unknown) {
      loaderOptions.push(options);
    }
    async reload() {}
    getSkills() {
      return { skills: [] };
    }
  },
}));

vi.mock("node:fs", () => ({
  existsSync: vi.fn(() => false),
  readdirSync: vi.fn(() => []),
  readFileSync: vi.fn(),
  writeFileSync: vi.fn(),
  mkdirSync: vi.fn(),
}));

import skillGate from "./index.js";

describe("session_start skill scan", () => {
  it("builds the resource loader without extensions", async () => {
    const handlers: Record<string, (event: unknown, ctx: unknown) => unknown> = {};
    skillGate({
      on: (event: string, handler: (event: unknown, ctx: unknown) => unknown) => {
        handlers[event] = handler;
      },
      registerCommand: () => {},
      registerShortcut: () => {},
    } as any);

    await handlers.session_start({ type: "session_start" }, { cwd: "/tmp" });

    expect(loaderOptions).toHaveLength(1);
    expect(loaderOptions[0]).toMatchObject({ noExtensions: true });
  });
});
