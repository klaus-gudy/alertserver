export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
  DELIVERED = 'delivered',
  READ = 'read',
}

/** Forward order of the non-terminal lifecycle; FAILED can happen from any state. */
export const NOTIFICATION_STATUS_RANK: NotificationStatus[] = [
  NotificationStatus.PENDING,
  NotificationStatus.SENT,
  NotificationStatus.DELIVERED,
  NotificationStatus.READ,
];
