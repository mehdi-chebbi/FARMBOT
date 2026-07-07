/*
  Warnings:

  - Made the column `farmId` on table `Conversation` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Conversation" DROP CONSTRAINT "Conversation_farmId_fkey";

-- AlterTable
ALTER TABLE "Conversation" ALTER COLUMN "farmId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("farmId") ON DELETE RESTRICT ON UPDATE CASCADE;
