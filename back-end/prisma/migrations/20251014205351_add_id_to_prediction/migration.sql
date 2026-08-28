-- AlterTable
ALTER TABLE "public"."Prediction" ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "Prediction_pkey" PRIMARY KEY ("id");
