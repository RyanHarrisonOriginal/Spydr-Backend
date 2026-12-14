import type { ICommand, ICommandHandler } from "../../shared/application/command.js";
import type { IProjectRepository } from "../../projects/repository.js";
import type { ITaskRepository } from "../repository.js";
import type { ITaskViews } from "../views.js";

export function diffDownstreamTaskIds(
  current: readonly string[],
  next: readonly string[]
): { add: string[]; remove: string[] } {
  const nextIds = new Set(next);
  const currentIds = new Set(current);
  return {
    add: [...nextIds].filter((id) => !currentIds.has(id)),
    remove: [...currentIds].filter((id) => !nextIds.has(id)),
  };
}

export class SetDownstreamBlocksCommand implements ICommand<string[] | null> {
  static readonly commandType = "tasks.setDownstreamBlocks";
  readonly commandType = SetDownstreamBlocksCommand.commandType;

  constructor(
    readonly userId: string,
    readonly orgId: string,
    readonly blockerNodeId: string,
    readonly taskIds: readonly string[]
  ) {}
}

export class SetDownstreamBlocksCommandHandler
  implements ICommandHandler<SetDownstreamBlocksCommand, string[] | null>
{
  readonly commandType = SetDownstreamBlocksCommand.commandType;

  constructor(
    private readonly tasks: ITaskRepository,
    private readonly projects: IProjectRepository,
    private readonly taskViews: ITaskViews
  ) {}

  async execute(command: SetDownstreamBlocksCommand): Promise<string[] | null> {
    const blocker = await this.readBlocker(command.orgId, command.blockerNodeId);
    if (!blocker) return null;

    const requested = [...new Set(command.taskIds.filter((id) => id.length > 0))];
    if (blocker.nodeType === "task" && requested.includes(blocker.id)) {
      throw new Error("Invalid task status: a task cannot block itself");
    }

    const current = await this.taskViews.listIdsBlockedBy(
      command.orgId,
      blocker.id
    );
    const { add, remove } = diffDownstreamTaskIds(current, requested);

    for (const taskId of add) {
      const task = await this.tasks.get({ id: taskId, orgId: command.orgId });
      if (!task || task.isDeleted) {
        throw new Error("Invalid downstream task");
      }
      task.applyUpdate({ status: "blocked", blockedByNodeId: blocker.id });
      await this.tasks.save(task);
    }

    for (const taskId of remove) {
      const task = await this.tasks.get({ id: taskId, orgId: command.orgId });
      if (!task || task.isDeleted) continue;
      if (task.details?.blockedByNodeId !== blocker.id) continue;
      task.applyUpdate({ status: "active" });
      await this.tasks.save(task);
    }

    return requested;
  }

  private async readBlocker(orgId: string, blockerNodeId: string) {
    const task = await this.tasks.get({ id: blockerNodeId, orgId });
    if (task && !task.isDeleted) {
      return { id: task.id, nodeType: "task" as const };
    }

    const project = await this.projects.get({ id: blockerNodeId, orgId });
    if (project && !project.isDeleted) {
      return { id: project.id, nodeType: "project" as const };
    }

    return null;
  }
}
