/*
  Warnings:

  - You are about to drop the column `parcelParcelId` on the `SatelliteImages` table. All the data in the column will be lost.
  - You are about to drop the column `userUserId` on the `SatelliteImages` table. All the data in the column will be lost.
  - Added the required column `farmId` to the `SatelliteImages` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "SatelliteImages" DROP CONSTRAINT "SatelliteImages_parcelParcelId_fkey";

-- DropForeignKey
ALTER TABLE "SatelliteImages" DROP CONSTRAINT "SatelliteImages_userUserId_fkey";

-- AlterTable
ALTER TABLE "SatelliteImages" DROP COLUMN "parcelParcelId",
DROP COLUMN "userUserId",
ADD COLUMN     "farmId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "SatelliteImages" ADD CONSTRAINT "SatelliteImages_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("farmId") ON DELETE RESTRICT ON UPDATE CASCADE;
