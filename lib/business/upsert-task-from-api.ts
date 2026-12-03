import { ensureTemplateForTaskCode } from "@/lib/templates/ensure-template-for-task-code";
import { applyAutoStepTaskOrderingAfterTaskChange } from "@/lib/business/apply-step-task-order";
import { resolveDefaultStepDocumentId } from "@/lib/business/default-task-step";
import type { HydrateCrmTaskTemplateFromRbxInput } from "@/lib/business/hydrate-crm-task-template-from-rbx";
import type { ApiTaskUpsertInput } from "@/lib/schemas/api-task";
import {
  crmPedidoIdFromExternalKey,
  toBoxTemplateData,
} from "@/lib/schemas/api-task";
import { listSteps } from "@/lib/repos/steps";
import {
  countSubTasksForTask,
  createTask,
  findTaskByExternalKey,
  getNextActiveTaskIndex,
  getTaskById,
  updateCrmPedidoTaskFields,
} from "@/lib/repos/tasks";

export type UpsertTaskFromApiResult = {
  action: "created" | "updated" | "skipped";
  taskId: string;
  templateSource?: "legacy" | "existing" | "payload" | "rbx";
  deferredRbxHydrate?: HydrateCrmTaskTemplateFromRbxInput;
};

async function loadDefaultStepId(): Promise<string> {
  const steps = await listSteps();
  const stepId = resolveDefaultStepDocumentId(
    steps.map((step) => ({ documentId: step.id, name: step.name })),
  );
  if (!stepId) {
    throw new Error("no_default_step");
  }
  return stepId;
}

function taskNeedsUpdate(
  existing: {
    name: string;
    qty: number;
    deliveryDate: string | null;
    lotNumber: number | null;
  },
  input: ApiTaskUpsertInput,
): boolean {
  const nextDelivery = input.deliveryDate ?? null;
  return (
    existing.name !== input.name ||
    existing.qty !== input.qty ||
    (existing.deliveryDate ?? null) !== nextDelivery ||
    (existing.lotNumber ?? null) !== input.lotNumber
  );
}

function buildDeferredHydrate(
  taskId: string,
  input: ApiTaskUpsertInput,
): HydrateCrmTaskTemplateFromRbxInput {
  return {
    taskId,
    code: input.templateTaskCode,
    fallbackName: input.name,
    versions: (input.versions ?? []).map(String),
    template: toBoxTemplateData(input.template),
  };
}

async function deferredHydrateIfTaskEmpty(
  taskId: string,
  input: ApiTaskUpsertInput,
): Promise<HydrateCrmTaskTemplateFromRbxInput | undefined> {
  const subTaskCount = await countSubTasksForTask(taskId);
  if (subTaskCount > 0) return undefined;
  return buildDeferredHydrate(taskId, input);
}

/**
 * Idempotent task upsert for the CRM REST API (`externalKey`).
 * Ensures template via legacy → existing shell → payload before create.
 * When only RBX can supply the template, defers that fetch so the API can
 * acknowledge quickly and hydrate subtasks in the background.
 */
export async function upsertTaskFromApi(
  input: ApiTaskUpsertInput,
): Promise<UpsertTaskFromApiResult> {
  const existing = await findTaskByExternalKey(input.externalKey);
  if (existing) {
    if (!taskNeedsUpdate(existing, input)) {
      const deferredRbxHydrate = await deferredHydrateIfTaskEmpty(
        existing.id,
        input,
      );
      return {
        action: "skipped",
        taskId: existing.id,
        ...(deferredRbxHydrate
          ? { templateSource: "rbx" as const, deferredRbxHydrate }
          : {}),
      };
    }
    const before = await getTaskById(existing.id);
    await updateCrmPedidoTaskFields(existing.id, {
      name: input.name,
      qty: input.qty,
      deliveryDate: input.deliveryDate ?? null,
      lotNumber: input.lotNumber,
    });
    const after = await getTaskById(existing.id);
    if (before && after) {
      await applyAutoStepTaskOrderingAfterTaskChange({
        before: {
          stepId: before.stepId,
          deliveryDate: before.deliveryDate,
        },
        after: {
          stepId: after.stepId,
          deliveryDate: after.deliveryDate,
        },
      });
    }
    const deferredRbxHydrate = await deferredHydrateIfTaskEmpty(
      existing.id,
      input,
    );
    return {
      action: "updated",
      taskId: existing.id,
      ...(deferredRbxHydrate
        ? { templateSource: "rbx" as const, deferredRbxHydrate }
        : {}),
    };
  }

  const templatePayload = toBoxTemplateData(input.template);
  const ensured = await ensureTemplateForTaskCode({
    code: input.templateTaskCode,
    fallbackName: input.name,
    versions: (input.versions ?? []).map(String),
    template: templatePayload,
    deferRbx: true,
  });

  const defaultStepId = await loadDefaultStepId();
  const index = await getNextActiveTaskIndex();
  const crmPedidoId = crmPedidoIdFromExternalKey(input.externalKey);

  const created = await createTask({
    name: input.name,
    qty: input.qty,
    deliveryDate: input.deliveryDate ?? null,
    index,
    status: "waiting",
    templateTaskCode: input.templateTaskCode,
    stepId: defaultStepId,
    crmPedidoId,
    crmItemKey: input.externalKey,
    lotNumber: input.lotNumber,
  });

  if ("deferred" in ensured && ensured.deferred) {
    return {
      action: "created",
      taskId: created.id,
      templateSource: "rbx",
      deferredRbxHydrate: buildDeferredHydrate(created.id, input),
    };
  }

  return {
    action: "created",
    taskId: created.id,
    templateSource: ensured.source,
  };
}
