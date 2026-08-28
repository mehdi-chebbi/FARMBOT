import { Injectable } from '@nestjs/common';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class FarmsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createFarmDto: CreateFarmDto, userId) {
    return this.prisma.$transaction(async (tx) => {
      // create farm
      const farm = await tx.farm.create({
        data: { ...createFarmDto, userId: userId },
      });

      // create project with same name

      // create discussion (conversation)
      await tx.conversation.create({
        data: {
          userId: userId,
          farmId: farm.farmId,
          title: farm.farmName,
        },
      });

      return farm; // you can also return { farm, project } if you need both
    });
  }

  async createMany(createFarmDtos: CreateFarmDto[], userId: number) {
    return await this.prisma.$transaction(async (tx) => {
      const results: Array<import('@prisma/client').Farm> = [];

      for (const dto of createFarmDtos) {
        // Create farm with parcels and crops
        console.log(dto, 'DTO');

        const farm = await tx.farm.create({
          data: {
            farmName: dto.farmName,
            farmDescription: dto.farmDescription,
            farmArea: dto.farmArea,
            irrigationId: dto.irrigationId,
            smartIrregation: dto.smartIrrigation,
            latitude: dto.latitude,
            longitude: dto.longitude,
            coordinates: dto.coordinates,
            mapLink: dto.mapLink,
            userId,
            parcels: {
              create: dto.parcels.map((parcel) => ({
                ...parcel,
                cropParcels: {
                  create: parcel.cropParcels.map((cropParcel) => ({
                    cropId: cropParcel.cropId,
                    plantingDate: cropParcel.plantingDate,
                    harvestingDate: cropParcel?.harvestingDate || null,
                  })),
                },
              })),
            },
            Conversation: { create: { title: dto.farmName, userId: userId } },
          },
          include: {
            parcels: {
              include: {
                cropParcels: true,
              },
            },
          },
        });
        results.push(farm);
      }

      return results;
    });
  }

  async createFarmWithParcelsAndCrops(dto: any, userId: number) {
    console.log(dto,"dto");
    
    return this.prisma.farm.create({
      data: {
        farmName: dto.farmName,
        farmDescription: dto.farmDescription,
        farmArea: dto.farmArea,
        irrigationId: dto.irrigationId,
        smartIrregation: dto.smartIrrigation,
        latitude: dto.latitude,
        longitude: dto.longitude,
        coordinates: dto.coordinates,
        mapLink: dto.mapLink,
        userId,
        parcels: {
          create: dto.parcels.map((parcel) => ({
            // Parcel data
            cropParcels: {
              create: parcel.cropParcels.map((cropParcel) => ({
                cropId: cropParcel.cropId,
                plantingDate: cropParcel.plantingDate,
                harvestingDate: cropParcel.harvestingDate,
              })),
            },
          })),
        },
      },
      include: {
        parcels: {
          include: {
            cropParcels: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.farm.findMany();
  }
  async findFarmsOfOneUser(userId: number) {
    return this.prisma.farm.findMany({ where: { userId: userId },include:{
      parcels: { include: { cropParcels: { include: { crop: true } } } },
    } });
  }

  async findOne(id: number) {
    return this.prisma.farm.findUnique({
      where: { farmId: id },
      include: {
        parcels: { include: { cropParcels: { include: { crop: true } } } },
        Conversation: true,
        irrigation: true,
      },
    });
  }

async update(id: number, updateFarmDto: UpdateFarmDto) {
  const { parcels, ...farmData } = updateFarmDto;
  return this.prisma.farm.update({
    where: { farmId: id }, // ✅ correct PK for Farm
    data: {
      ...farmData,
      parcels: parcels
        ? {
            upsert: parcels.map((p) => ({
              where: { parcelId: p.parcelId ?? 0 }, 
              update: {
                cropParcels: p.cropParcels
                  ? {
                      deleteMany: {}, // clears old cropParcels
                      create: p.cropParcels.map((cp) => ({
                        cropId: cp.cropId,
                        plantingDate: new Date(cp.plantingDate),
                        harvestingDate: cp.harvestingDate
                          ? new Date(cp.harvestingDate)
                          : null,
                      })),
                    }
                  : undefined,
              },
              create: {
                // ❌ no farmId here → Prisma links automatically
                cropParcels: p.cropParcels
                  ? {
                      create: p.cropParcels.map((cp) => ({
                        cropId: cp.cropId,
                        plantingDate: new Date(cp.plantingDate),
                        harvestingDate: cp.harvestingDate
                          ? new Date(cp.harvestingDate)
                          : null,
                      })),
                    }
                  : undefined,
              },
            })),
          }
        : undefined,
    },
    include: {
      parcels: { include: { cropParcels: true } },
    },
  });
}



  async remove(id: number) {
  return this.prisma.$transaction(async (tx) => {
    // Delete conversations linked to this farm
    await tx.conversation.deleteMany({
      where: { farmId: id },
    });

    // Delete cropParcels inside parcels of this farm
    await tx.cropParcel.deleteMany({
      where: {
        parcel: { farmId: id },
      },
    });

    // Delete parcels of this farm
    await tx.parcel.deleteMany({
      where: { farmId: id },
    });
    
    await tx.satelliteImages.deleteMany({
    where: { farmId: id },
  });
    // Finally delete the farm
    return tx.farm.delete({
      where: { farmId: id },
    });
  });
}

}
