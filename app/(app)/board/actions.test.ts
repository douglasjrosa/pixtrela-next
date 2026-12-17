import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
const updateTaskBoardFields = vi.fn();
const listStepsRepo = vi.fn();
const listBoardSubtaskCore = vi.fn();
const listBoardSubtaskOpenActivities = vi.fn();
const listBoardSubTasksForTask = vi.fn();
const listBoardSubtaskSessionHistory = vi.fn();
const listBoardSubtaskAssignees = vi.fn();
const listSubTaskActivitySessions = vi.fn();
const listActiveTaskOrderRows = vi.fn();
const listActiveTaskLayoutRows = vi.fn();
const getTaskById = vi.fn();
const getSubTaskById = vi.fn();
const listSubTasksWithRelationsForTask = vi.fn();
const updateSubTaskLinkedToPrevious = vi.fn();
const updateSubTaskMaxSameTimeWorkers = vi.fn();
const replaceSubTaskAssignees = vi.fn();
const skipFinishSubTasks = vi.fn();
const applyAutoStepTaskOrderingAfterTaskChange = vi.fn();
const createSubTask = vi.fn();
const updateSubTask = vi.fn();
const listOpenUserIdsBySubTaskIds = vi.fn();
const listUserNamesByIds = vi.fn();
const runTaskSubTaskSyncRoutine = vi.fn();
vi.mock("@/lib/repos/group-runs", () => ({
  listOpenSessionLive: vi.fn(async () => []),
  listOpenUserIdsBySubTaskIds: (...args: unknown[]) =>
    listOpenUserIdsBySubTaskIds(...args),
}));

vi.mock("@/lib/repos/users", () => ({
  listUserNamesByIds: (...args: unknown[]) => listUserNamesByIds(...args),
}));

vi.mock("@/lib/repos/subtask-lifecycle", () => ({
  runTaskSubTaskSyncRoutine: (...args: unknown[]) =>
    runTaskSubTaskSyncRoutine(...args),
}));

vi.mock("@/lib/repos/material-flags-settings", () => ({
  getMaterialFlagsSettings: vi.fn(async () => ({ id: "s1", enabled: true })),
}));

vi.mock("@/lib/repos/material-flags", () => ({
  releaseFlagsForSubTask: vi.fn(),
}));

vi.mock("@/auth", () => ({
  auth: vi.fn(async () => ({
    user: { id: "mgr-1", role: "manager" },
    jwt: "",
  })),
}));

vi.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => revalidateTag(...args),
  unstable_cache: (fn: () => unknown) => fn,
}));

vi.mock("@/lib/board/load-board-progress", () => ({
  loadBoardProgressByTaskId: vi.fn(async () => ({
    progressByTaskId: {},
    badgesByTaskId: {},
    assignedCountByColaboratorId: {},
  })),
  loadGlobalAssignedCountByColaboratorId: vi.fn(async () => ({})),
}));

vi.mock("@/app/(app)/tasks/[documentId]/actions", () => ({
  createSubTask: (...args: unknown[]) => createSubTask(...args),
  updateSubTask: (...args: unknown[]) => updateSubTask(...args),
}));

vi.mock("@/lib/repos/steps", () => ({
  listSteps: (...args: unknown[]) => listStepsRepo(...args),
}));

vi.mock("@/lib/repos/tasks", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/repos/tasks")>();
  return {
    ...actual,
    updateTaskBoardFields: (...args: unknown[]) => updateTaskBoardFields(...args),
    listBoardSubtaskCore: (...args: unknown[]) => listBoardSubtaskCore(...args),
    listBoardSubtaskOpenActivities: (...args: unknown[]) =>
      listBoardSubtaskOpenActivities(...args),
    listBoardSubTasksForTask: (...args: unknown[]) =>
      listBoardSubTasksForTask(...args),
    listBoardSubtaskSessionHistory: (...args: unknown[]) =>
      listBoardSubtaskSessionHistory(...args),
    listBoardSubtaskAssignees: (...args: unknown[]) =>
      listBoardSubtaskAssignees(...args),
    listSubTaskActivitySessions: (...args: unknown[]) =>
      listSubTaskActivitySessions(...args),
    getTaskById: (...args: unknown[]) => getTaskById(...args),
    listActiveTaskOrderRows: (...args: unknown[]) =>
      listActiveTaskOrderRows(...args),
    listActiveTaskLayoutRows: (...args: unknown[]) =>
      listActiveTaskLayoutRows(...args),
    listActiveTasksForBoardColumn: vi.fn(async () => []),
    countActiveTasksByStepId: vi.fn(async () => 0),
    getSubTaskById: (...args: unknown[]) => getSubTaskById(...args),
    listSubTasksWithRelationsForTask: (...args: unknown[]) =>
      listSubTasksWithRelationsForTask(...args),
    updateSubTaskLinkedToPrevious: (...args: unknown[]) =>
      updateSubTaskLinkedToPrevious(...args),
    updateSubTaskMaxSameTimeWorkers: (...args: unknown[]) =>
      updateSubTaskMaxSameTimeWorkers(...args),
    replaceSubTaskAssignees: (...args: unknown[]) =>
      replaceSubTaskAssignees(...args),
    skipFinishSubTasks: (...args: unknown[]) => skipFinishSubTasks(...args),
  };
});

vi.mock("@/lib/business/apply-step-task-order", () => ({
  applyAutoStepTaskOrderingAfterTaskChange: (...args: unknown[]) =>
    applyAutoStepTaskOrderingAfterTaskChange(...args),
}));

describe("board/actions drizzle", () => {
  beforeEach(() => {
    vi.resetModules();
    revalidateTag.mockReset();
    updateTaskBoardFields.mockReset();
    listStepsRepo.mockReset();
    listBoardSubtaskCore.mockReset();
    listBoardSubtaskOpenActivities.mockReset();
    listBoardSubTasksForTask.mockReset();
    listBoardSubtaskSessionHistory.mockReset();
    listBoardSubtaskAssignees.mockReset();
    listSubTaskActivitySessions.mockReset();
    getTaskById.mockReset();
    listActiveTaskOrderRows.mockReset();
    listActiveTaskLayoutRows.mockReset();
    listActiveTaskOrderRows.mockResolvedValue([]);
    listActiveTaskLayoutRows.mockResolvedValue([]);
    getSubTaskById.mockReset();
    listSubTasksWithRelationsForTask.mockReset();
    updateSubTaskLinkedToPrevious.mockReset();
    updateSubTaskMaxSameTimeWorkers.mockReset();
    replaceSubTaskAssignees.mockReset();
    skipFinishSubTasks.mockReset();
    skipFinishSubTasks.mockResolvedValue(undefined);
    listOpenUserIdsBySubTaskIds.mockReset();
    listOpenUserIdsBySubTaskIds.mockResolvedValue(new Map());
    listUserNamesByIds.mockReset();
    listUserNamesByIds.mockResolvedValue([]);
    runTaskSubTaskSyncRoutine.mockReset();
    runTaskSubTaskSyncRoutine.mockResolvedValue(undefined);
    updateSubTask.mockReset();
    applyAutoStepTaskOrderingAfterTaskChange.mockReset();
    listStepsRepo.mockResolvedValue([
      { id: "step-uuid", name: "Produção", index: 1, taskOrderBy: "manual", tasksPerLoad: 10 },
    ]);
    getTaskById.mockResolvedValue({
      stepId: "step-uuid",
      deliveryDate: "2026-08-01",
    });
  });

  it("applyBoardTaskRelativeMove persists before placement on manual column", async () => {
    listActiveTaskOrderRows.mockResolvedValue([
      {
        id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1",
        stepId: "step-uuid",
        index: 0,
        deliveryDate: null,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
      {
        id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2",
        stepId: "step-uuid",
        index: 1,
        deliveryDate: null,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    ]);
    getTaskById.mockImplementation(async (id: string) => ({
      id,
      stepId: "step-uuid",
      deliveryDate: null,
      index: id.endsWith("1") ? 0 : 1,
    }));

    const { applyBoardTaskRelativeMove } = await import("./actions");
    await applyBoardTaskRelativeMove({
      taskDocumentId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2",
      targetStepKanbanId: 0,
      placement: {
        kind: "before",
        anchorDocumentId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1",
      },
    });

    expect(updateTaskBoardFields).toHaveBeenCalled();
    expect(revalidateTag).toHaveBeenCalledWith("drizzle:tasks", "default");
  });

  it("applyBoardTaskOrder maps kanban step id to uuid", async () => {
    const { applyBoardTaskOrder } = await import("./actions");
    await applyBoardTaskOrder([
      { documentId: "task-1", index: 0, stepId: 0 },
    ]);
    expect(updateTaskBoardFields).toHaveBeenCalledWith("task-1", {
      index: 0,
      stepId: "step-uuid",
    });
    expect(revalidateTag).toHaveBeenCalledWith("drizzle:tasks", "default");
    expect(revalidateTag).toHaveBeenCalledWith("drizzle:steps", "default");
  });

  it("loadBoardSubtasks reads cached core without live producing fields", async () => {
    listBoardSubtaskCore.mockResolvedValue({
      rows: [
        {
          id: "sub-1",
          name: "Corte",
          status: "waiting",
          sharingType: "duration",
          qty: 1,
          expectedTime: 60,
          timeSpent: 0,
        },
      ],
      assigneeRows: [],
    });

    const { loadBoardSubtasks } = await import("./actions");
    const result = await loadBoardSubtasks("task-1");
    expect(listBoardSubtaskCore).toHaveBeenCalledWith("task-1");
    expect(result[0]?.documentId).toBe("sub-1");
    expect(result[0]?.linkedToPrevious).toBe(false);
    expect(result[0]?.maxSameTimeWorkers).toBe(1);
    expect(result[0]?.sessions).toEqual([]);
    expect(result[0]?.producingColaboratorIds).toEqual([]);
  });

  it("loadBoardSubtaskLive maps open activities", async () => {
    listBoardSubTasksForTask.mockResolvedValue([{ id: "sub-1" }]);
    listBoardSubtaskOpenActivities.mockResolvedValue([
      {
        subTaskId: "sub-1",
        colaboratorId: "u-1",
        colaboratorName: "Ana",
        action: "started",
        timestamp: new Date("2026-07-16T11:00:00.000Z"),
        qty: 0,
      },
    ]);

    const { loadBoardSubtaskLive } = await import("./actions");
    const live = await loadBoardSubtaskLive("task-1");
    expect(listBoardSubtaskOpenActivities).toHaveBeenCalledWith(["sub-1"]);
    expect(live["sub-1"]?.producingColaboratorIds).toEqual(["u-1"]);
  });

  it("loadBoardSubtaskSessions loads history for finished subtasks only", async () => {
    listBoardSubTasksForTask.mockResolvedValue([
      { id: "sub-pending", status: "waiting" },
      { id: "sub-done", status: "finished" },
    ]);
    listBoardSubtaskSessionHistory.mockResolvedValue([
      {
        subTaskId: "sub-done",
        colaboratorId: "u-1",
        colaboratorName: "Ana",
        action: "started",
        timestamp: new Date("2026-07-16T10:00:00.000Z"),
        qty: 0,
      },
      {
        subTaskId: "sub-done",
        colaboratorId: "u-1",
        colaboratorName: "Ana",
        action: "stoped",
        timestamp: new Date("2026-07-16T10:01:00.000Z"),
        qty: 0,
      },
    ]);

    const { loadBoardSubtaskSessions } = await import("./actions");
    const result = await loadBoardSubtaskSessions("task-1");

    expect(listBoardSubtaskSessionHistory).toHaveBeenCalledWith(["sub-done"]);
    expect(result["sub-done"]).toHaveLength(1);
    expect(result["sub-pending"]).toBeUndefined();
  });

  it("loadBoardSubtaskSession delegates to listSubTaskActivitySessions", async () => {
    listSubTaskActivitySessions.mockResolvedValue([
      {
        colaboratorDocumentId: "u-1",
        colaboratorName: "Ana",
        startedAt: "2026-07-16T10:00:00.000Z",
        finishedAt: "2026-07-16T10:01:00.000Z",
        durationSec: 60,
        qty: 0,
      },
    ]);

    const { loadBoardSubtaskSession } = await import("./actions");
    const result = await loadBoardSubtaskSession("sub-1");

    expect(listSubTaskActivitySessions).toHaveBeenCalledWith("sub-1");
    expect(result).toHaveLength(1);
  });

  it("pollBoardProgress loads totals and layout from task repo", async () => {
    listActiveTaskLayoutRows.mockResolvedValue([
      {
        id: "task-1",
        status: "producing",
        stepId: "step-uuid",
        index: 2,
        name: "Caixa",
        qty: 4,
        lotNumber: 45210,
        deliveryDate: "2026-08-01",
        endedAt: null,
        totalTimeSpent: 10,
        totalExpectedTime: 100,
      },
    ]);

    const { pollBoardProgress } = await import("./actions");
    const snapshot = await pollBoardProgress([
      { documentId: "task-1", status: "waiting" },
    ]);
    expect(snapshot.totalsByTaskId["task-1"]).toEqual({
      totalTimeSpent: 10,
      totalExpectedTime: 100,
    });
    expect(snapshot.layoutByTaskId["task-1"]).toEqual({
      status: "producing",
      stepId: 0,
      index: 2,
      name: "Caixa",
      qty: 4,
      lotNumber: 45210,
      deliveryDate: "2026-08-01",
      endedAt: null,
    });
  });

  it("updateBoardSubtaskLink copies previous assignees when linking", async () => {
    listSubTasksWithRelationsForTask.mockResolvedValue([
      {
        id: "st-1",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
      {
        id: "st-2",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-old"],
        dependencyIds: [],
      },
    ]);
    listBoardSubtaskAssignees.mockResolvedValue([
      { subTaskId: "st-2", userId: "u-head", name: "Head" },
    ]);

    const { updateBoardSubtaskLink } = await import("./actions");
    const result = await updateBoardSubtaskLink("task-1", "st-2", true);

    expect(updateSubTaskLinkedToPrevious).toHaveBeenCalledWith("st-2", true);
    expect(replaceSubTaskAssignees).toHaveBeenCalledWith("st-2", ["u-head"]);
    expect(updateSubTaskMaxSameTimeWorkers).not.toHaveBeenCalled();
    expect(result).toEqual({
      documentId: "st-2",
      linkedToPrevious: true,
      assignedTo: [{ documentId: "u-head", name: "Head" }],
    });
    expect(revalidateTag).toHaveBeenCalledWith("drizzle:subTasks", "default");
    expect(revalidateTag).toHaveBeenCalledWith(
      "board-subtasks:task-1",
      "default",
    );
  });

  it("updateBoardSubtaskLink equalizes maxSameTimeWorkers when linking", async () => {
    listSubTasksWithRelationsForTask.mockResolvedValue([
      {
        id: "st-1",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
      {
        id: "st-2",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 2,
        assignedToIds: ["u-old"],
        dependencyIds: [],
      },
    ]);
    listBoardSubtaskAssignees.mockResolvedValue([
      { subTaskId: "st-2", userId: "u-head", name: "Head" },
    ]);

    const { updateBoardSubtaskLink } = await import("./actions");
    await updateBoardSubtaskLink("task-1", "st-2", true);

    expect(updateSubTaskMaxSameTimeWorkers).toHaveBeenCalledTimes(1);
    expect(updateSubTaskMaxSameTimeWorkers).toHaveBeenCalledWith("st-1", 2);
  });

  it("updateBoardSubtaskLink unlinks without clearing assignees", async () => {
    listSubTasksWithRelationsForTask.mockResolvedValue([
      {
        id: "st-1",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
      {
        id: "st-2",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: true,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
    ]);
    listBoardSubtaskAssignees.mockResolvedValue([
      { subTaskId: "st-2", userId: "u-head", name: "Head" },
    ]);

    const { updateBoardSubtaskLink } = await import("./actions");
    await updateBoardSubtaskLink("task-1", "st-2", false);

    expect(updateSubTaskLinkedToPrevious).toHaveBeenCalledWith("st-2", false);
    expect(replaceSubTaskAssignees).not.toHaveBeenCalled();
  });

  it("updateBoardSubtaskAssignees propagates head assignees to chain members", async () => {
    const siblings = [
      {
        id: "st-1",
        taskId: "task-1",
        name: "Cut",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
        subTaskCategoryId: "cat-cut",
      },
      {
        id: "st-2",
        taskId: "task-1",
        name: "Pack",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: true,
        maxSameTimeWorkers: 2,
        assignedToIds: ["u-head", "u-helper"],
        dependencyIds: [],
        subTaskCategoryId: "cat-pack",
      },
    ];
    listSubTasksWithRelationsForTask.mockResolvedValue(siblings);
    getSubTaskById.mockImplementation(async (id: string) =>
      siblings.find((row) => row.id === id) ?? null,
    );

    const { updateBoardSubtaskAssignees } = await import("./actions");
    await updateBoardSubtaskAssignees("st-1", "task-1", ["u-head", "u-new"]);

    expect(updateSubTask).toHaveBeenCalledTimes(2);
    expect(updateSubTask).toHaveBeenNthCalledWith(
      1,
      "st-1",
      "task-1",
      expect.objectContaining({
        assignedToIds: ["u-head", "u-new"],
        maxSameTimeWorkers: 2,
        subTaskCategoryId: "cat-cut",
      }),
    );
    expect(updateSubTask).toHaveBeenNthCalledWith(
      2,
      "st-2",
      "task-1",
      expect.objectContaining({
        assignedToIds: ["u-head", "u-new"],
        maxSameTimeWorkers: 2,
        subTaskCategoryId: "cat-pack",
      }),
    );
  });

  it("updateBoardSubtaskAssignees can update only the head", async () => {
    const siblings = [
      {
        id: "st-1",
        taskId: "task-1",
        name: "Cut",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 2,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
      {
        id: "st-2",
        taskId: "task-1",
        name: "Pack",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: true,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
    ];
    listSubTasksWithRelationsForTask.mockResolvedValue(siblings);
    getSubTaskById.mockImplementation(async (id: string) =>
      siblings.find((row) => row.id === id) ?? null,
    );

    const { updateBoardSubtaskAssignees } = await import("./actions");
    await updateBoardSubtaskAssignees(
      "st-1",
      "task-1",
      ["u-head", "u-new"],
      false,
    );

    expect(updateSubTask).toHaveBeenCalledTimes(2);
    expect(updateSubTask).toHaveBeenCalledWith(
      "st-1",
      "task-1",
      expect.objectContaining({ assignedToIds: ["u-head", "u-new"] }),
    );
    expect(updateSubTask).toHaveBeenCalledWith(
      "st-2",
      "task-1",
      expect.objectContaining({ assignedToIds: ["u-head", "u-new"] }),
    );
  });

  it("updateBoardSubtaskAssignees applies one set to every linked member", async () => {
    const siblings = [
      {
        id: "st-1",
        taskId: "task-1",
        name: "Cut",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
      {
        id: "st-2",
        taskId: "task-1",
        name: "Pack",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: true,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
    ];
    listSubTasksWithRelationsForTask.mockResolvedValue(siblings);
    getSubTaskById.mockImplementation(async (id: string) =>
      siblings.find((row) => row.id === id) ?? null,
    );

    const { updateBoardSubtaskAssignees } = await import("./actions");
    await updateBoardSubtaskAssignees("st-2", "task-1", ["u-other"]);
    expect(updateSubTask).toHaveBeenCalledWith(
      "st-1",
      "task-1",
      expect.objectContaining({ assignedToIds: ["u-other"] }),
    );
    expect(updateSubTask).toHaveBeenCalledWith(
      "st-2",
      "task-1",
      expect.objectContaining({ assignedToIds: ["u-other"] }),
    );
  });

  it("updateBoardSubtaskAssignees strips shared removals from the group", async () => {
    const siblings = [
      {
        id: "st-1",
        taskId: "task-1",
        name: "Cut",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 2,
        assignedToIds: ["u-head", "u-extra"],
        dependencyIds: [],
      },
      {
        id: "st-2",
        taskId: "task-1",
        name: "Pack",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: true,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
    ];
    listSubTasksWithRelationsForTask.mockResolvedValue(siblings);
    getSubTaskById.mockImplementation(async (id: string) =>
      siblings.find((row) => row.id === id) ?? null,
    );

    const { updateBoardSubtaskAssignees } = await import("./actions");
    await updateBoardSubtaskAssignees("st-1", "task-1", ["u-extra"], false);

    expect(updateSubTask).toHaveBeenCalledTimes(2);
    expect(updateSubTask).toHaveBeenCalledWith(
      "st-1",
      "task-1",
      expect.objectContaining({ assignedToIds: ["u-extra"] }),
    );
    expect(updateSubTask).toHaveBeenCalledWith(
      "st-2",
      "task-1",
      expect.objectContaining({ assignedToIds: ["u-extra"] }),
    );
  });

  it("updateBoardSubtaskAssignees copies a member edit onto the whole group", async () => {
    const siblings = [
      {
        id: "st-1",
        taskId: "task-1",
        name: "Cut",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
      {
        id: "st-2",
        taskId: "task-1",
        name: "Pack",
        qty: 1,
        expectedTime: 10,
        sharingType: "duration",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: true,
        maxSameTimeWorkers: 2,
        assignedToIds: ["u-head"],
        dependencyIds: [],
      },
    ];
    listSubTasksWithRelationsForTask.mockResolvedValue(siblings);
    getSubTaskById.mockImplementation(async (id: string) =>
      siblings.find((row) => row.id === id) ?? null,
    );

    const { updateBoardSubtaskAssignees } = await import("./actions");
    await updateBoardSubtaskAssignees("st-2", "task-1", ["u-head", "u-extra"]);

    expect(updateSubTask).toHaveBeenCalledTimes(2);
    expect(updateSubTask).toHaveBeenCalledWith(
      "st-1",
      "task-1",
      expect.objectContaining({ assignedToIds: ["u-head", "u-extra"] }),
    );
    expect(updateSubTask).toHaveBeenCalledWith(
      "st-2",
      "task-1",
      expect.objectContaining({ assignedToIds: ["u-head", "u-extra"] }),
    );
  });

  it("skipFinishBoardSubtasks finishes idle chains without pay", async () => {
    listSubTasksWithRelationsForTask.mockResolvedValue([
      {
        id: "st-1",
        index: 0,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-1"],
        dependencyIds: [],
        sharingType: "duration",
      },
      {
        id: "st-2",
        index: 1,
        status: "waiting",
        activationStatus: "unlocked",
        linkedToPrevious: true,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-1"],
        dependencyIds: [],
        sharingType: "duration",
      },
    ]);

    const { skipFinishBoardSubtasks } = await import("./actions");
    const result = await skipFinishBoardSubtasks("task-1", ["st-2"]);

    expect(skipFinishSubTasks).toHaveBeenCalledWith(["st-1", "st-2"]);
    expect(runTaskSubTaskSyncRoutine).toHaveBeenCalledWith("task-1");
    expect(result).toEqual({ skippedIds: ["st-1", "st-2"], blocked: [] });
  });

  it("skipFinishBoardSubtasks leaves open-session chains untouched", async () => {
    listSubTasksWithRelationsForTask.mockResolvedValue([
      {
        id: "st-1",
        index: 0,
        status: "producing",
        activationStatus: "unlocked",
        linkedToPrevious: false,
        maxSameTimeWorkers: 1,
        assignedToIds: ["u-1"],
        dependencyIds: [],
        sharingType: "duration",
      },
    ]);
    listOpenUserIdsBySubTaskIds.mockResolvedValue(new Map([["st-1", ["u-1"]]]));
    listUserNamesByIds.mockResolvedValue([{ id: "u-1", name: "Ana" }]);

    const { skipFinishBoardSubtasks } = await import("./actions");
    const result = await skipFinishBoardSubtasks("task-1", ["st-1"]);

    expect(skipFinishSubTasks).not.toHaveBeenCalled();
    expect(runTaskSubTaskSyncRoutine).not.toHaveBeenCalled();
    expect(result).toEqual({
      skippedIds: [],
      blocked: [{ memberIds: ["st-1"], producerNames: ["Ana"] }],
    });
  });
});
