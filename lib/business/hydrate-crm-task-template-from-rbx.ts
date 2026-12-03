import type { BoxTemplateData } from "@/integrations/ribermax/rbx/rbx-types";
import { materializeTemplateSubTasksOntoTask } from "@/lib/repos/tasks";
import { ensureTemplateForTaskCode } from "@/lib/templates/ensure-template-for-task-code";

export type HydrateCrmTaskTemplateFromRbxInput = {
  taskId: string;
  code: string;
  fallbackName: string;
  versions?: readonly string[];
  template?: BoxTemplateData | null;
};

/**
 * Background path: fetch/create template (RBX when needed), then attach
 * subtasks to a CRM task that was created before the template was ready.
 */
export async function hydrateCrmTaskTemplateFromRbx(
  input: HydrateCrmTaskTemplateFromRbxInput,
): Promise<void> {
  await ensureTemplateForTaskCode({
    code: input.code,
    fallbackName: input.fallbackName,
    versions: input.versions,
    template: input.template ?? null,
  });
  await materializeTemplateSubTasksOntoTask(input.taskId);
}
