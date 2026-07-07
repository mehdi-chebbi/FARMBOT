/*
  Warnings:

  - A unique constraint covering the columns `[irrigationNameAr]` on the table `Irrigation` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[irrigationNameFr]` on the table `Irrigation` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."Irrigation" ADD COLUMN     "descriptionAr" TEXT,
ADD COLUMN     "descriptionFr" TEXT,
ADD COLUMN     "irrigationNameAr" TEXT,
ADD COLUMN     "irrigationNameFr" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Irrigation_irrigationNameAr_key" ON "public"."Irrigation"("irrigationNameAr");

-- CreateIndex
CREATE UNIQUE INDEX "Irrigation_irrigationNameFr_key" ON "public"."Irrigation"("irrigationNameFr");
