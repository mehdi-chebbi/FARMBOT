import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from 'nestjs-prisma';
import { lastValueFrom } from 'rxjs';
import * as fs from 'fs';
import FormData from 'form-data';
import { REACTION } from '@prisma/client';

@Injectable()
export class ChatbotService {
  constructor(
    private prisma: PrismaService,
    private http: HttpService,
  ) {}

  async handleAudioMessage(
    userId: number,
    conversationId: number,
    file: Express.Multer.File,
  ) {
    // Prepare form-data with file stream
    const formData = new FormData();
    formData.append('file', fs.createReadStream(file.path));

    // Send audio to transcription API
    const transcriptRes = await lastValueFrom(
      this.http.post(
        process.env.AI_URL+'/api/audio/transcribe',
       
        formData,
        { headers: formData.getHeaders() },
      ),
    );

    const { success } = transcriptRes.data;
    if (!success) {
      return { success: false, message: 'Transcription failed.' };
    }

    return transcriptRes.data;
  }

  async handleUserMessage(
    consersationId: number,
    text?: string,
    imageFile?: Express.Multer.File,
    language?:string
  ) {
    const formData = new FormData();
    console.log('language',language);
    
    if (text) {
      formData.append('context_text', text);
    }

    if (language) {
      formData.append('system_language', language);
    }

    if (imageFile) {
      formData.append('image_file', fs.createReadStream(imageFile.path), {
        filename: imageFile.originalname,
        contentType: imageFile.mimetype,
      });
    }

    const conversation = await this.prisma.conversation.findFirstOrThrow({
      where: { conversationId: +consersationId },
      include: {
        User: true,
        farm: {
          include: {
            parcels: { include: { cropParcels: { include: { crop: true } } } },
          },
        },
      },
    });
   

    let auxRole = '';
    if (conversation.User?.role === 'Farmer') auxRole = 'Agriculteur';
    else if (conversation.User?.role === 'Agronomist')
      auxRole = 'Agent de vulgarisation';
    else if (conversation.User?.role === 'Consultant')
      auxRole = 'Conseiller agricole';
    else if (conversation.User?.role === 'Researcher') auxRole = 'Expert';
    else if (conversation.User?.role === 'Other')
      auxRole = "Agent d'assistance";

    console.log('auxRole', auxRole);

    // Append other fields
    formData.append(
      'crop_type',
      conversation.farm.parcels[0].cropParcels[0].crop.cropName,
    );
    formData.append('session_id', +consersationId);
    formData.append('user_name', conversation.farm.userId);
    formData.append('role', auxRole);

    console.log('============================');
    console.log(formData);
    console.log('============================');

    await this.saveMessage(
      +consersationId,
      'User',
      imageFile ? 'image' : 'text',
      text || 'image',
      imageFile ? `/uploads/images/${imageFile.filename}` : undefined,
    );
    try {
      const analysisRes = await lastValueFrom(
        this.http.post(
          process.env.AI_URL+'/api/chatbot/analyzer',
          
          formData,
          {
            headers: {
              ...formData.getHeaders(),
            },
          },
        ),
      );

      const { success, analysis, disease_name } = analysisRes.data;
      console.log('Response:', analysisRes.data);
      const msg = await this.saveMessage(
        +consersationId,
        'Bot',
        'text',
        analysis || 'image',
      );
      let response: any = { success, analysis, messageId: msg.messageId };
      if (disease_name && imageFile) {
        let diseaseCrop = await this.prisma.diseaseCrop.findFirst({
          where: {
            Disease: {
              diseaseName: disease_name,
            },
            cropId: conversation.farm.parcels[0].cropParcels[0].cropId,
          },
        });
        if (diseaseCrop) {
          let detection = await this.prisma.diseaseDetection.create({
            data: {
              parcelId: conversation.farm.parcels[0].parcelId,
              diseaseCropId: diseaseCrop?.id,
              imageUrl: `/uploads/images/${imageFile?.filename}`,
            },
          });
          response = {
            ...response,
            detection: true,
            diseaseName: disease_name,
          };
        }
      }
      return response;
    } catch (error) {
      // console.error('Error:', error.message);
      throw error;
    }
  }

  async saveMessage(
    conversationId: number,
    sender: 'User' | 'Bot',
    messageType: 'text' | 'image' | 'audio',
    content: string,
    mediaUrl?: string,
  ) {
    return await this.prisma.message.create({
      data: { conversationId, sender, messageType, content, mediaUrl },
    });
  }
  async getMessages(conversationId: number) {
    return this.prisma.message.findMany({
      where: { conversationId: +conversationId },
      orderBy: { createdAt: 'asc' },
    });
  }
  async updateMessage(messageId: number, reaction: REACTION) {
    return this.prisma.message.update({
      where: { messageId },
      data: { reaction },
    });
  }
  async getUserFeedback() {
    const users = await this.prisma.user.findMany({
      include: {
        conversation: {
          include: { messages: true },
        },
      },
    });

    return users.map((u) => {
      let like = 0;
      let dislike = 0;

      u.conversation.forEach((c) => {
        c.messages.forEach((m) => {
          if (m.reaction === 'LIKE') like++;
          if (m.reaction === 'DISLIKE') dislike++;
        });
      });

      return {
        userId: u.userId,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        like,
        dislike,
      };
    });
  }
}
