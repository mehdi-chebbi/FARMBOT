import { Injectable } from '@nestjs/common';
import {
  CreateAiPredictionDto,
  CreatePredictionDto,
} from './dto/create-prediction.dto';
import { UpdatePredictionDto } from './dto/update-prediction.dto';
import { PrismaService } from 'nestjs-prisma';
import axios from 'axios';

@Injectable()
export class PredictionsService {
  constructor(private readonly prisma: PrismaService) {}
  async create(dto: CreatePredictionDto) {
    const { parcelId, stage, temperature, humidity, irrigation } = dto;

    const parcel = await this.prisma.parcel.findUniqueOrThrow({
      where: { parcelId },
      include: { cropParcels: { include: { crop: true } } },
    });

    console.log(parcel.cropParcels[0].crop);
    console.log(dto);

    const diseaseCrop = await this.prisma.diseaseCrop.findFirst({
      where: {
        cropId: parcel.cropParcels[0].cropId,
        stage: stage,
        temperatureMin: { lte: temperature },
        temperatureMax: { gte: temperature },
        humidityMin: { lte: humidity },
        humidityMax: { gte: humidity },
        irrigation: irrigation,
      },
      include: { Disease: true },
    });

    if (diseaseCrop) {
      const prediction = await this.prisma.prediction.create({
        data: { ...dto, diseaseCropId: diseaseCrop.id },
        include: {},
      });

      return {
        predictionId: prediction.id,
        diseaseCrop,
      };
    }
    return null;
  }
  async createAiPrediction(dto: CreateAiPredictionDto) {
    // For AI predictions, we might have a different logic or data source.
    // Here, we'll just log and create a prediction without diseaseCrop association.
    console.log('Creating AI Prediction:', dto);
 
    try {
       const formData = new FormData();
      Object.entries(dto).forEach(([k,v],index)=>{
        formData.append(k,v);
      }
      )
      const response=await axios.post(
        process.env.AI_URL + '/api/prediction/maladie',
        formData,
      );
      console.log(response.data);
      return response.data;
    } catch (error) {
      // console.log(error);
      throw new Error('Error communicating with AI service',error);
      
    }
  
  }

  findAll() {
    return `This action returns all predictions`;
  }

  async getUsersReactionStats() {
    const users = await this.prisma.user.findMany({
      include: {
        farms: {
          include: {
            parcels: {
              include: {
                Prediction: true,
              },
            },
          },
        },
      },
    });

    return users.map((user) => {
      // Collect all predictions for this user's parcels
      const allPredictions = user.farms.flatMap((farm) =>
        farm.parcels.flatMap((parcel) => parcel.Prediction),
      );

      const likes = allPredictions.filter((p) => p.reaction === 'LIKE').length;
      const dislikes = allPredictions.filter(
        (p) => p.reaction === 'DISLIKE',
      ).length;

      return {
        id: user.userId,
        fullName: user.fullName,
        email: user.email,
        avatar: user.profileImageUrl,
        role: user.role,
        likes,
        dislikes,
      };
    });
  }

  async getLatestPredictions() {
    const predictions = await this.prisma.prediction.findMany({
      take: 100,
      orderBy: { predictionDate: 'desc' },
      include: {
        deseaseCrop: {
          include: {
            crop: true,
            Disease: true,
          },
        },
        parcel: {
          include: {
            farm: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });

    return predictions.map((p) => ({
      id: p.id,
      predictionDate: p.predictionDate,
      reaction: p.reaction,
      farmName: p.parcel?.farm?.farmName || null,
      diseaseCrop:
        p.deseaseCrop?.crop?.cropName && p.deseaseCrop?.Disease?.diseaseName
          ? `${p.deseaseCrop.crop.cropName} - ${p.deseaseCrop.Disease.diseaseName}`
          : null,
      user: {
        fullName: p.parcel?.farm?.user?.fullName || null,
        email: p.parcel?.farm?.user?.email || null,
        avatar: p.parcel?.farm?.user?.profileImageUrl || null,
      },
    }));
  }

  findOne(id: number) {
    return `This action returns a #${id} prediction`;
  }

  update(id: number, updatePredictionDto: UpdatePredictionDto) {
    return `This action updates a #${id} prediction`;
  }

  async updateReaction(
    predictionId: number,
    reaction: 'LIKE' | 'DISLIKE' | 'NOTHING',
  ) {
    try {
      const updated = await this.prisma.prediction.update({
        where: { id: predictionId },
        data: { reaction },
      });
      return updated;
    } catch (error) {
      console.error(error);
      throw new Error('Error updating reaction');
    }
  }

  remove(id: number) {
    return `This action removes a #${id} prediction`;
  }
}
