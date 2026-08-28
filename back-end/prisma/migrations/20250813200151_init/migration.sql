-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('Farmer', 'Agronomist', 'Consultant', 'Researcher', 'Other');

-- CreateEnum
CREATE TYPE "public"."MessageType" AS ENUM ('text', 'image', 'audio', 'file');

-- CreateEnum
CREATE TYPE "public"."Sender" AS ENUM ('User', 'Bot');

-- CreateTable
CREATE TABLE "public"."User" (
    "userId" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "organization" TEXT,
    "role" "public"."Role" NOT NULL DEFAULT 'Farmer',

    CONSTRAINT "User_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "public"."Farmer" (
    "farmerId" INTEGER NOT NULL,

    CONSTRAINT "Farmer_pkey" PRIMARY KEY ("farmerId")
);

-- CreateTable
CREATE TABLE "public"."Project" (
    "projectId" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "farmId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("projectId")
);

-- CreateTable
CREATE TABLE "public"."Farm" (
    "farmId" SERIAL NOT NULL,
    "farmName" TEXT NOT NULL,
    "farmDescription" TEXT,
    "farmArea" TEXT,
    "irregationType" TEXT NOT NULL,
    "smartIrregation" BOOLEAN NOT NULL DEFAULT false,
    "latitude" TEXT,
    "longitude" TEXT,
    "mapLink" TEXT,
    "farmerId" INTEGER NOT NULL,

    CONSTRAINT "Farm_pkey" PRIMARY KEY ("farmId")
);

-- CreateTable
CREATE TABLE "public"."Parcel" (
    "parcelId" SERIAL NOT NULL,
    "farmId" INTEGER NOT NULL,

    CONSTRAINT "Parcel_pkey" PRIMARY KEY ("parcelId")
);

-- CreateTable
CREATE TABLE "public"."CropType" (
    "cropId" SERIAL NOT NULL,

    CONSTRAINT "CropType_pkey" PRIMARY KEY ("cropId")
);

-- CreateTable
CREATE TABLE "public"."CropParcel" (
    "cropId" INTEGER NOT NULL,
    "parcelId" INTEGER NOT NULL,
    "plantingDate" TIMESTAMP(3) NOT NULL,
    "harvestingDate" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CropParcel_pkey" PRIMARY KEY ("cropId","parcelId")
);

-- CreateTable
CREATE TABLE "public"."Irrigation" (
    "irrigationId" SERIAL NOT NULL,
    "irrigationName" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "Irrigation_pkey" PRIMARY KEY ("irrigationId")
);

-- CreateTable
CREATE TABLE "public"."Disease" (
    "diseaseId" SERIAL NOT NULL,
    "diseaseName" TEXT NOT NULL,
    "diseaseDescription" TEXT NOT NULL,

    CONSTRAINT "Disease_pkey" PRIMARY KEY ("diseaseId")
);

-- CreateTable
CREATE TABLE "public"."FarmGoals" (
    "goalId" SERIAL NOT NULL,
    "goalName" TEXT NOT NULL,
    "goalDescription" TEXT NOT NULL,

    CONSTRAINT "FarmGoals_pkey" PRIMARY KEY ("goalId")
);

-- CreateTable
CREATE TABLE "public"."Alert" (
    "alertId" SERIAL NOT NULL,
    "farmId" INTEGER NOT NULL,
    "alertType" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Alert_pkey" PRIMARY KEY ("alertId")
);

-- CreateTable
CREATE TABLE "public"."Conversation" (
    "conversationId" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "projectId" INTEGER,
    "title" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("conversationId")
);

-- CreateTable
CREATE TABLE "public"."Message" (
    "messageId" SERIAL NOT NULL,
    "conversationId" INTEGER NOT NULL,
    "sender" "public"."Sender" NOT NULL,
    "messageType" "public"."MessageType" NOT NULL DEFAULT 'text',
    "content" TEXT,
    "mediaUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("messageId")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- AddForeignKey
ALTER TABLE "public"."Farmer" ADD CONSTRAINT "Farmer_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "public"."User"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Project" ADD CONSTRAINT "Project_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "public"."Farm"("farmId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Farm" ADD CONSTRAINT "Farm_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "public"."Farmer"("farmerId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Parcel" ADD CONSTRAINT "Parcel_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "public"."Farm"("farmId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CropParcel" ADD CONSTRAINT "CropParcel_parcelId_fkey" FOREIGN KEY ("parcelId") REFERENCES "public"."Parcel"("parcelId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CropParcel" ADD CONSTRAINT "CropParcel_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "public"."CropType"("cropId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Alert" ADD CONSTRAINT "Alert_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "public"."Farm"("farmId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Conversation" ADD CONSTRAINT "Conversation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("projectId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Message" ADD CONSTRAINT "Message_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "public"."Conversation"("conversationId") ON DELETE RESTRICT ON UPDATE CASCADE;
