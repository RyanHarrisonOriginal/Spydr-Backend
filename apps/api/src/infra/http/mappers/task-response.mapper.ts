import type { ITaskListItem } from "../../../domains/tasks/views.js";
import type { TaskNode } from "../../../domains/tasks/models/index.js";
import type { IRepresentationMapper } from "../../../domains/shared/mappers/mapper.js";
import { nodeLifecycleResponse } from "./node-lifecycle-response.js";
import {
  PersonResponseMapper,
  type IPersonResponse,
} from "./person-response.mapper.js";

export interface ITaskProjectResponse {
  id: string;
  title: string;
}

export interface ITaskBlockerResponse {
  id: string;
  title: string;
  nodeType?: "task" | "project";
}

export interface ITaskResponse {
  id: string;
  userId: string;
  organizationId: string;
  nodeType: "task";
  title: string;
  body: string;
  status: string;
  priority: string;
  area: string | null;
  tags: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  isDeleted: boolean;
  deletedAt: string | null;
  project: ITaskProjectResponse | null;
  assignee: IPersonResponse | null;
  blockedBy: ITaskBlockerResponse | null;
  details: {
    emoji: string | null;
    dueDate: string | null;
    completedAt: string | null;
    isBlocked: boolean;
    blockedByNodeId: string | null;
    followUpAt: string | null;
    waitingNote: string | null;
    estimatedMinutes: number | null;
    assigneePersonNodeId: string | null;
    tags: string[];
    createdAt: string;
    updatedAt: string;
  } | null;
}

export class TaskResponseMapper
  implements IRepresentationMapper<TaskNode, ITaskResponse>
{
  constructor(private readonly personMapper = new PersonResponseMapper()) {}

  toRepresentation(domain: TaskNode, project: ITaskProjectResponse | null = null): ITaskResponse {
    return {
      id: domain.id,
      userId: domain.userId,
      organizationId: domain.orgId,
      nodeType: domain.nodeType,
      title: domain.title,
      body: domain.body,
      status: domain.status,
      priority: domain.priority,
      area: domain.area,
      tags: domain.tags,
      sortOrder: domain.sortOrder,
      createdAt: domain.createdAt.toISOString(),
      updatedAt: domain.updatedAt.toISOString(),
      archivedAt: domain.archivedAt?.toISOString() ?? null,
      ...nodeLifecycleResponse(domain),
      project,
      assignee: domain.assignee
        ? this.personMapper.toRepresentation(domain.assignee)
        : null,
      blockedBy: domain.blockedBy,
      details: domain.details
        ? {
            emoji: domain.details.emoji,
            dueDate: this.toDateOnly(domain.details.dueDate),
            completedAt: domain.details.completedAt?.toISOString() ?? null,
            isBlocked: domain.details.isBlocked,
            blockedByNodeId: domain.details.blockedByNodeId,
            followUpAt: domain.details.followUpAt?.toISOString() ?? null,
            waitingNote: domain.details.waitingNote,
            estimatedMinutes: domain.details.estimatedMinutes,
            assigneePersonNodeId: domain.details.assigneePersonNodeId,
            tags: domain.details.tags,
            createdAt: domain.details.createdAt.toISOString(),
            updatedAt: domain.details.updatedAt.toISOString(),
          }
        : null,
    };
  }

  toListRepresentation(item: ITaskListItem): ITaskResponse {
    return this.toRepresentation(item.task, item.project);
  }

  private toDateOnly(date: Date | null): string | null {
    return date?.toISOString().slice(0, 10) ?? null;
  }
}
