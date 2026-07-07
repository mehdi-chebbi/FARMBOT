/*
  Warnings:

  - You are about to drop the column `deseaseCropId` on the `DiseaseDetection` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[parcelId,diseaseCropId,detectionDate]` on the table `DiseaseDetection` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `diseaseCropId` to the `DiseaseDetection` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "DiseaseDetection" DROP CONSTRAINT "DiseaseDetection_deseaseCropId_fkey";

-- DropIndex
DROP INDEX "DiseaseDetection_parcelId_deseaseCropId_detectionDate_key";

-- AlterTable
ALTER TABLE "DiseaseDetection" DROP COLUMN "deseaseCropId",
ADD COLUMN     "diseaseCropId" INTEGER NOT NULL,
ALTER COLUMN "detectionDate" SET DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "DiseaseDetection_parcelId_diseaseCropId_detectionDate_key" ON "DiseaseDetection"("parcelId", "diseaseCropId", "detectionDate");

-- AddForeignKey
ALTER TABLE "DiseaseDetection" ADD CONSTRAINT "DiseaseDetection_diseaseCropId_fkey" FOREIGN KEY ("diseaseCropId") REFERENCES "DiseaseCrop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
