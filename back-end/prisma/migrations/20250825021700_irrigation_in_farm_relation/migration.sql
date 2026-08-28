/*
  Warnings:

  - You are about to drop the column `irregationType` on the `Farm` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `Farm` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Farm" DROP COLUMN "irregationType",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "irrigationId" INTEGER,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AddForeignKey
ALTER TABLE "Farm" ADD CONSTRAINT "Farm_irrigationId_fkey" FOREIGN KEY ("irrigationId") REFERENCES "Irrigation"("irrigationId") ON DELETE SET NULL ON UPDATE CASCADE;
