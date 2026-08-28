/*
  Warnings:

  - A unique constraint covering the columns `[cropNameFr]` on the table `CropType` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[diseaseNameFr]` on the table `Disease` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."CropType" ADD COLUMN     "cropNameFr" TEXT;

-- AlterTable
ALTER TABLE "public"."Disease" ADD COLUMN     "diseaseNameFr" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "CropType_cropNameFr_key" ON "public"."CropType"("cropNameFr");

-- CreateIndex
CREATE UNIQUE INDEX "Disease_diseaseNameFr_key" ON "public"."Disease"("diseaseNameFr");
