-- CreateTable
CREATE TABLE "public"."SatelliteImages" (
    "id" SERIAL NOT NULL,
    "data" JSONB NOT NULL,
    "polygon" JSONB NOT NULL,
    "polygon_id" VARCHAR(255),
    "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(0),
    "userUserId" INTEGER,
    "parcelParcelId" INTEGER,

    CONSTRAINT "SatelliteImages_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."SatelliteImages" ADD CONSTRAINT "SatelliteImages_userUserId_fkey" FOREIGN KEY ("userUserId") REFERENCES "public"."User"("userId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SatelliteImages" ADD CONSTRAINT "SatelliteImages_parcelParcelId_fkey" FOREIGN KEY ("parcelParcelId") REFERENCES "public"."Parcel"("parcelId") ON DELETE SET NULL ON UPDATE CASCADE;
