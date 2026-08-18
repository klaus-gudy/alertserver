import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { NotificationLog } from './entities/notification-log.entity';
import { NotificationChannel } from './enums/notification-channel.enum';
import { NotificationSource } from './enums/notification-source.enum';
import {
  NOTIFICATION_STATUS_RANK,
  NotificationStatus,
} from './enums/notification-status.enum';

export interface CreatePendingInput {
  channel: NotificationChannel;
  source: NotificationSource;
  sourceDetail?: string;
  callerService?: string;
  recipient: string;
  payload: Record<string, unknown>;
  referenceId?: string;
}

export interface MarkSentInput {
  providerMessageId: string;
  providerResponse?: unknown;
}

export interface MarkFailedInput {
  errorMessage: string;
  providerResponse?: unknown;
}

export interface UpdateStatusInput {
  status: NotificationStatus;
  providerResponse?: unknown;
}

/**
 * Shape actually written by safeUpdate. Kept separate from TypeORM's
 * QueryDeepPartialEntity, whose mapped type rejects a plain `null` for
 * jsonb columns even though Postgres/TypeORM handle it fine at runtime —
 * cast at the single call site instead of fighting that type everywhere.
 */
interface NotificationLogUpdate {
  status?: NotificationStatus;
  providerMessageId?: string;
  providerResponse?: unknown;
  errorMessage?: string;
  sentAt?: Date;
  statusUpdatedAt?: Date;
}

/**
 * Durable audit log for every notification send attempt. Every public
 * method swallows its own DB errors (logs, never throws) so an audit-write
 * failure can never break an actual send — persistence is a side effect,
 * not a gate.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(NotificationLog)
    private readonly repository: Repository<NotificationLog>,
  ) {}

  async createPending(input: CreatePendingInput): Promise<string | null> {
    try {
      const row = this.repository.create({
        channel: input.channel,
        source: input.source,
        sourceDetail: input.sourceDetail ?? null,
        callerService: input.callerService ?? null,
        recipient: input.recipient,
        payload: input.payload,
        referenceId: input.referenceId ?? null,
        status: NotificationStatus.PENDING,
      });
      const saved = await this.repository.save(row);
      return saved.id;
    } catch (error) {
      this.logger.error(
        `Failed to record pending notification: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }

  async markSent(id: string | null, input: MarkSentInput): Promise<void> {
    if (!id) return;
    await this.safeUpdate(id, {
      status: NotificationStatus.SENT,
      providerMessageId: input.providerMessageId,
      providerResponse: input.providerResponse ?? null,
      sentAt: new Date(),
      statusUpdatedAt: new Date(),
    });
  }

  async markFailed(id: string | null, input: MarkFailedInput): Promise<void> {
    if (!id) return;
    await this.safeUpdate(id, {
      status: NotificationStatus.FAILED,
      errorMessage: input.errorMessage,
      providerResponse: input.providerResponse ?? null,
      statusUpdatedAt: new Date(),
    });
  }

  /** Used by channel-specific status webhooks (e.g. WhatsApp) to react to delivery confirmations. */
  async updateStatusByProviderMessageId(
    providerMessageId: string,
    input: UpdateStatusInput,
  ): Promise<void> {
    try {
      const row = await this.repository.findOne({
        where: { providerMessageId },
      });
      if (!row) {
        this.logger.warn(
          `No notification found for providerMessageId=${providerMessageId}`,
        );
        return;
      }
      if (!this.isForwardTransition(row.status, input.status)) {
        this.logger.warn(
          `Ignoring non-forward status transition ${row.status} -> ${input.status} for providerMessageId=${providerMessageId}`,
        );
        return;
      }
      await this.safeUpdate(row.id, {
        status: input.status,
        providerResponse: input.providerResponse ?? row.providerResponse,
        statusUpdatedAt: new Date(),
      });
    } catch (error) {
      this.logger.error(
        `Failed to update status for providerMessageId=${providerMessageId}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private isForwardTransition(
    current: NotificationStatus,
    incoming: NotificationStatus,
  ): boolean {
    if (incoming === NotificationStatus.FAILED) return true;
    return (
      NOTIFICATION_STATUS_RANK.indexOf(incoming) >
      NOTIFICATION_STATUS_RANK.indexOf(current)
    );
  }

  private async safeUpdate(
    id: string,
    partial: NotificationLogUpdate,
  ): Promise<void> {
    try {
      await this.repository.update(
        id,
        partial as QueryDeepPartialEntity<NotificationLog>,
      );
    } catch (error) {
      this.logger.error(
        `Failed to update notification ${id}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
