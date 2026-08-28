-- CreateEnum
CREATE TYPE "Stage" AS ENUM ('init', 'grow', 'harvest', 'late');

-- CreateTable
CREATE TABLE "Prediction" (
    "parcelId" INTEGER NOT NULL,
    "DiseaseCropId" INTEGER NOT NULL,
    "predictionDate" TIMESTAMP(3) NOT NULL,
    "stage" "Stage" NOT NULL,
    "temperature" DOUBLE PRECISION NOT NULL,
    "humidity" DOUBLE PRECISION NOT NULL,
    "irrigation" BOOLEAN NOT NULL
);

-- CreateTable
CREATE TABLE "Recommendation" (
    "id" SERIAL NOT NULL,
    "diseaseCropId" INTEGER NOT NULL,
    "recommendationText" TEXT NOT NULL,

    CONSTRAINT "Recommendation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiseaseCrop" (
    "cropId" INTEGER NOT NULL,
    "deseaseId" INTEGER NOT NULL,
    "id" SERIAL NOT NULL,

    CONSTRAINT "DiseaseCrop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiseaseDetection" (
    "parcelId" INTEGER NOT NULL,
    "deseaseCropId" INTEGER NOT NULL,
    "detectionDate" TIMESTAMP(3) NOT NULL,
    "imageUrl" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Prediction_parcelId_DiseaseCropId_predictionDate_key" ON "Prediction"("parcelId", "DiseaseCropId", "predictionDate");

-- CreateIndex
CREATE UNIQUE INDEX "DiseaseCrop_cropId_deseaseId_key" ON "DiseaseCrop"("cropId", "deseaseId");

-- CreateIndex
CREATE UNIQUE INDEX "DiseaseDetection_parcelId_deseaseCropId_detectionDate_key" ON "DiseaseDetection"("parcelId", "deseaseCropId", "detectionDate");

-- AddForeignKey
ALTER TABLE "Prediction" ADD CONSTRAINT "Prediction_parcelId_fkey" FOREIGN KEY ("parcelId") REFERENCES "Parcel"("parcelId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Prediction" ADD CONSTRAINT "Prediction_DiseaseCropId_fkey" FOREIGN KEY ("DiseaseCropId") REFERENCES "DiseaseCrop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_diseaseCropId_fkey" FOREIGN KEY ("diseaseCropId") REFERENCES "DiseaseCrop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiseaseDetection" ADD CONSTRAINT "DiseaseDetection_parcelId_fkey" FOREIGN KEY ("parcelId") REFERENCES "Parcel"("parcelId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiseaseDetection" ADD CONSTRAINT "DiseaseDetection_deseaseCropId_fkey" FOREIGN KEY ("deseaseCropId") REFERENCES "DiseaseCrop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
