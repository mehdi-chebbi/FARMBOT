/*
  Warnings:

  - A unique constraint covering the columns `[cropNameAr]` on the table `CropType` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[diseaseNameAr]` on the table `Disease` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."CropType" ADD COLUMN     "cropNameAr" TEXT;

-- AlterTable
ALTER TABLE "public"."Disease" ADD COLUMN     "diseaseNameAr" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "CropType_cropNameAr_key" ON "public"."CropType"("cropNameAr");

-- CreateIndex
CREATE UNIQUE INDEX "Disease_diseaseNameAr_key" ON "public"."Disease"("diseaseNameAr");
