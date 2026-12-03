import { beforeEach, describe, expect, it, vi } from "vitest";

const ensureTemplateForTaskCode = vi.fn();
const materializeTemplateSubTasksOntoTask = vi.fn();

vi.mock("@/lib/templates/ensure-template-for-task-code", () => ({
  ensureTemplateForTaskCode: (...args: unknown[]) =>
    ensureTemplateForTaskCode(...args),
}));

vi.mock("@/lib/repos/tasks", () => ({
  materializeTemplateSubTasksOntoTask: (...args: unknown[]) =>
    materializeTemplateSubTasksOntoTask(...args),
}));

import { hydrateCrmTaskTemplateFromRbx } from "./hydrate-crm-task-template-from-rbx";

describe("hydrateCrmTaskTemplateFromRbx", () => {
  beforeEach(() => {
    ensureTemplateForTaskCode.mockReset();
    materializeTemplateSubTasksOntoTask.mockReset();
    ensureTemplateForTaskCode.mockResolvedValue({
      templateId: "tpl",
      source: "rbx",
    });
    materializeTemplateSubTasksOntoTask.mockResolvedValue({ applied: true });
  });

  it("ensures template via RBX then materializes subtasks onto the task", async () => {
    await hydrateCrmTaskTemplateFromRbx({
      taskId: "t1",
      code: "30",
      fallbackName: "Box",
      versions: ["20"],
      template: null,
    });

    expect(ensureTemplateForTaskCode).toHaveBeenCalledWith({
      code: "30",
      fallbackName: "Box",
      versions: ["20"],
      template: null,
    });
    expect(materializeTemplateSubTasksOntoTask).toHaveBeenCalledWith("t1");
  });
});
