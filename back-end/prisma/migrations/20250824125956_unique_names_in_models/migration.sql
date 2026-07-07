/*
  Warnings:

  - A unique constraint covering the columns `[cropName]` on the table `CropType` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[diseaseName]` on the table `Disease` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[goalName]` on the table `FarmGoals` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `cropName` to the `CropType` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."CropType" ADD COLUMN     "cropName" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "CropType_cropName_key" ON "public"."CropType"("cropName");

-- CreateIndex
CREATE UNIQUE INDEX "Disease_diseaseName_key" ON "public"."Disease"("diseaseName");

-- CreateIndex
CREATE UNIQUE INDEX "FarmGoals_goalName_key" ON "public"."FarmGoals"("goalName");
