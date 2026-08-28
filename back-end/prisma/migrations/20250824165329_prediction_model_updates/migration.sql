/*
  Warnings:

  - You are about to drop the column `DiseaseCropId` on the `Prediction` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[parcelId,diseaseCropId,predictionDate]` on the table `Prediction` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `humidityMax` to the `DiseaseCrop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `humidityMin` to the `DiseaseCrop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `irrigation` to the `DiseaseCrop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `stage` to the `DiseaseCrop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `temperatureMax` to the `DiseaseCrop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `temperatureMin` to the `DiseaseCrop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `diseaseCropId` to the `Prediction` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Prediction" DROP CONSTRAINT "Prediction_DiseaseCropId_fkey";

-- DropIndex
DROP INDEX "Prediction_parcelId_DiseaseCropId_predictionDate_key";

-- AlterTable
ALTER TABLE "DiseaseCrop" ADD COLUMN     "humidityMax" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "humidityMin" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "irrigation" BOOLEAN NOT NULL,
ADD COLUMN     "stage" "Stage" NOT NULL,
ADD COLUMN     "temperatureMax" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "temperatureMin" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "Prediction" DROP COLUMN "DiseaseCropId",
ADD COLUMN     "diseaseCropId" INTEGER NOT NULL,
ALTER COLUMN "predictionDate" SET DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "Prediction_parcelId_diseaseCropId_predictionDate_key" ON "Prediction"("parcelId", "diseaseCropId", "predictionDate");

-- AddForeignKey
ALTER TABLE "Prediction" ADD CONSTRAINT "Prediction_diseaseCropId_fkey" FOREIGN KEY ("diseaseCropId") REFERENCES "DiseaseCrop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiseaseCrop" ADD CONSTRAINT "DiseaseCrop_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "CropType"("cropId") ON DELETE RESTRICT ON UPDATE CASCADE;
