import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsersTable1767454857432 implements MigrationInterface {
  name = 'CreateUsersTable1767454857432';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if index exists before dropping
    const indexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE schemaname = 'public' 
      AND indexname = 'users_email_key'
    `);

    if (indexExists.length > 0) {
      await queryRunner.query(`DROP INDEX "public"."users_email_key"`);
    }

    // Check if table exists
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'users'
    `);

    if (tableExists.length > 0) {
      // Drop columns if they exist
      await queryRunner.query(
        `ALTER TABLE "users" DROP COLUMN IF EXISTS "name"`,
      );
      await queryRunner.query(
        `ALTER TABLE "users" DROP COLUMN IF EXISTS "email_verified"`,
      );
      await queryRunner.query(
        `ALTER TABLE "users" DROP COLUMN IF EXISTS "image"`,
      );
      await queryRunner.query(
        `ALTER TABLE "users" DROP COLUMN IF EXISTS "role"`,
      );

      // Check if enum exists before dropping
      const enumExists = await queryRunner.query(`
        SELECT 1 FROM pg_type 
        WHERE typname = 'UserRole'
      `);
      if (enumExists.length > 0) {
        await queryRunner.query(`DROP TYPE "public"."UserRole"`);
      }

      // Add new columns if they don't exist
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD COLUMN IF NOT EXISTS "firstName" character varying NOT NULL
      `);
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD COLUMN IF NOT EXISTS "lastName" character varying NOT NULL
      `);
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD COLUMN IF NOT EXISTS "middleName" character varying
      `);
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD COLUMN IF NOT EXISTS "googleId" character varying
      `);
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD COLUMN IF NOT EXISTS "authProvider" character varying NOT NULL DEFAULT 'local'
      `);
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP NOT NULL DEFAULT now()
      `);
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
      `);
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMP
      `);

      // Handle ID column changes more carefully
      const idColumnType = await queryRunner.query(`
        SELECT data_type FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'id'
      `);

      if (idColumnType.length > 0 && idColumnType[0].data_type !== 'uuid') {
        await queryRunner.query(
          `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_pkey"`,
        );
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "id"`);
        await queryRunner.query(`
          ALTER TABLE "users" 
          ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()
        `);
        await queryRunner.query(`
          ALTER TABLE "users" 
          ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
        `);
      }

      // Handle email column
      await queryRunner.query(
        `ALTER TABLE "users" DROP COLUMN IF EXISTS "email"`,
      );
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD "email" character varying NOT NULL
      `);
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email")
      `);

      // Handle password column
      await queryRunner.query(
        `ALTER TABLE "users" DROP COLUMN IF EXISTS "password"`,
      );
      await queryRunner.query(`
        ALTER TABLE "users" 
        ADD "password" character varying
      `);
    } else {
      // Create table from scratch if it doesn't exist
      await queryRunner.query(`
        CREATE TABLE "users" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "firstName" character varying NOT NULL,
          "lastName" character varying NOT NULL,
          "middleName" character varying,
          "email" character varying NOT NULL,
          "googleId" character varying,
          "authProvider" character varying NOT NULL DEFAULT 'local',
          "password" character varying,
          "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
          "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
          "deletedAt" TIMESTAMP,
          CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"),
          CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email")
        )
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Simplified rollback - just drop and recreate
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}
