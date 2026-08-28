-- CreateEnum
CREATE TYPE "public"."REACTION" AS ENUM ('NOTHING', 'LIKE', 'DISLIKE');

-- AlterTable
ALTER TABLE "public"."Message" ADD COLUMN     "reaction" "public"."REACTION" NOT NULL DEFAULT 'NOTHING';
