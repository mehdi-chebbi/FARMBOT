/*
  Warnings:

  - You are about to drop the column `deseaseId` on the `DiseaseCrop` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[cropId,diseaseId]` on the table `DiseaseCrop` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `diseaseId` to the `DiseaseCrop` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "DiseaseCrop_cropId_deseaseId_key";

-- AlterTable
ALTER TABLE "DiseaseCrop" DROP COLUMN "deseaseId",
ADD COLUMN     "diseaseId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "DiseaseCrop_cropId_diseaseId_key" ON "DiseaseCrop"("cropId", "diseaseId");

-- AddForeignKey
ALTER TABLE "DiseaseCrop" ADD CONSTRAINT "DiseaseCrop_diseaseId_fkey" FOREIGN KEY ("diseaseId") REFERENCES "Disease"("diseaseId") ON DELETE RESTRICT ON UPDATE CASCADE;
