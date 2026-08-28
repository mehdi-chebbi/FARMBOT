/*
  Warnings:

  - You are about to drop the column `subtanceId` on the `Recommendation` table. All the data in the column will be lost.
  - Added the required column `substanceId` to the `Recommendation` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Recommendation" DROP CONSTRAINT "Recommendation_subtanceId_fkey";

-- AlterTable
ALTER TABLE "Recommendation" DROP COLUMN "subtanceId",
ADD COLUMN     "substanceId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_substanceId_fkey" FOREIGN KEY ("substanceId") REFERENCES "Substance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
