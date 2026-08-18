import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateNotificationLogs1787089565556 implements MigrationInterface {
    name = 'CreateNotificationLogs1787089565556'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."notification_logs_channel_enum" AS ENUM('whatsapp', 'sms')`);
        await queryRunner.query(`CREATE TYPE "public"."notification_logs_source_enum" AS ENUM('api', 'event')`);
        await queryRunner.query(`CREATE TYPE "public"."notification_logs_status_enum" AS ENUM('pending', 'sent', 'failed', 'delivered', 'read')`);
        await queryRunner.query(`CREATE TABLE "notification_logs" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "channel" "public"."notification_logs_channel_enum" NOT NULL, "source" "public"."notification_logs_source_enum" NOT NULL, "source_detail" character varying, "caller_service" character varying, "recipient" character varying NOT NULL, "payload" jsonb NOT NULL, "reference_id" character varying, "status" "public"."notification_logs_status_enum" NOT NULL DEFAULT 'pending', "provider_message_id" character varying, "provider_response" jsonb, "error_message" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "sent_at" TIMESTAMP WITH TIME ZONE, "status_updated_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_19c524e644cdeaebfcffc284871" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_32542699ef891ad6490ac79b8d" ON "notification_logs" ("caller_service") `);
        await queryRunner.query(`CREATE INDEX "IDX_111bc60cf25a8b1660f97fca5a" ON "notification_logs" ("reference_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_d4b5db29e4ddf0d27eef6c1349" ON "notification_logs" ("provider_message_id") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_d4b5db29e4ddf0d27eef6c1349"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_111bc60cf25a8b1660f97fca5a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_32542699ef891ad6490ac79b8d"`);
        await queryRunner.query(`DROP TABLE "notification_logs"`);
        await queryRunner.query(`DROP TYPE "public"."notification_logs_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."notification_logs_source_enum"`);
        await queryRunner.query(`DROP TYPE "public"."notification_logs_channel_enum"`);
    }

}
