/*
  Warnings:

  - Added the required column `dose` to the `Recommendation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `frequence` to the `Recommendation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subtanceId` to the `Recommendation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tasks` to the `Recommendation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Recommendation" ADD COLUMN     "dose" INTEGER NOT NULL,
ADD COLUMN     "frequence" INTEGER NOT NULL,
ADD COLUMN     "subtanceId" INTEGER NOT NULL,
ADD COLUMN     "tasks" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "Substance" (
    "id" SERIAL NOT NULL,
    "substanceName" TEXT NOT NULL,

    CONSTRAINT "Substance_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_subtanceId_fkey" FOREIGN KEY ("subtanceId") REFERENCES "Substance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
