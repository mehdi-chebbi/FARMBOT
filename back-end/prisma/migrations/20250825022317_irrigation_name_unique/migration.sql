/*
  Warnings:

  - A unique constraint covering the columns `[irrigationName]` on the table `Irrigation` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Irrigation_irrigationName_key" ON "Irrigation"("irrigationName");
