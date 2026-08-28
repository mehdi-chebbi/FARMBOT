-- CreateTable
CREATE TABLE "public"."RecommendationFeedback" (
    "id" SERIAL NOT NULL,
    "reaction" "public"."REACTION" NOT NULL DEFAULT 'NOTHING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userUserId" INTEGER,
    "recommendationId" INTEGER,

    CONSTRAINT "RecommendationFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RecommendationFeedback_userUserId_recommendationId_key" ON "public"."RecommendationFeedback"("userUserId", "recommendationId");

-- AddForeignKey
ALTER TABLE "public"."RecommendationFeedback" ADD CONSTRAINT "RecommendationFeedback_userUserId_fkey" FOREIGN KEY ("userUserId") REFERENCES "public"."User"("userId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RecommendationFeedback" ADD CONSTRAINT "RecommendationFeedback_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES "public"."Recommendation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
