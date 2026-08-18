import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
} from 'typeorm';
import { NotificationChannel } from '../enums/notification-channel.enum';
import { NotificationSource } from '../enums/notification-source.enum';
import { NotificationStatus } from '../enums/notification-status.enum';

/**
 * Durable audit record of every notification send attempt, across all
 * channels. Answers: what was sent, who to, which channel, which upstream
 * service asked for it, and whether the provider confirmed delivery.
 */
@Entity('notification_logs')
export class NotificationLog {
  // gen_random_uuid() ships in Postgres core since v13; no uuid-ossp extension needed.
  @PrimaryColumn({ type: 'uuid', default: () => 'gen_random_uuid()' })
  id: string;

  @Column({ type: 'enum', enum: NotificationChannel })
  channel: NotificationChannel;

  @Column({ type: 'enum', enum: NotificationSource })
  source: NotificationSource;

  @Column({ type: 'varchar', nullable: true })
  sourceDetail: string | null;

  @Index()
  @Column({ type: 'varchar', nullable: true })
  callerService: string | null;

  @Column({ type: 'varchar' })
  recipient: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, unknown>;

  @Index()
  @Column({ type: 'varchar', nullable: true })
  referenceId: string | null;

  @Column({
    type: 'enum',
    enum: NotificationStatus,
    default: NotificationStatus.PENDING,
  })
  status: NotificationStatus;

  @Index()
  @Column({ type: 'varchar', nullable: true })
  providerMessageId: string | null;

  /** Raw external JSON blob returned by the provider; shape varies by provider/channel. */
  @Column({ type: 'jsonb', nullable: true })
  providerResponse: any;

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  sentAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  statusUpdatedAt: Date | null;
}
