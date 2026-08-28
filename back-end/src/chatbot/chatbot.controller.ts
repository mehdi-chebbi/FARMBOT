import {
  Controller,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
  Param,
  BadRequestException,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ApiTags, ApiConsumes, ApiBody, ApiSecurity } from '@nestjs/swagger';
import { ChatbotService } from './chatbot.service';
import { patch } from 'axios';
import { REACTION } from '@prisma/client';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@ApiTags('Chatbot')
@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) { }

  @Post('message/:conversationId')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/images',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(
            null,
            `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`,
          );
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          return cb(
            new BadRequestException('Only image files are allowed!'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        text: { type: 'string', example: 'Hello there!' },
        image: { type: 'string', format: 'binary' },
      },
    },
  })
  async handleMessage(
    @Param('conversationId') conversationId: number,
    @Body('text') text?: string,
    @Body('language') language?:string,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.chatbotService.handleUserMessage(conversationId, text, image,language);
  }

  @Post('audio')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/audio',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(
            null,
            `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`,
          );
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('audio/')) {
          return cb(new Error('Only audio files are allowed!'), false);
        }
        cb(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        userId: { type: 'number' },
        conversationId: { type: 'number' },
      },
    },
  })
  async uploadAudio(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { userId: number; conversationId: number },
  ) {
    return this.chatbotService.handleAudioMessage(
      body.userId,
      body.conversationId,
      file,
    );
  }

  @Post('test-save')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        sender: { type: 'string' },
        content: { type: 'string' },
        messageType: { type: 'string' },
        conversationId: { type: 'number' },
      },
    },
  })
  async testSaveMessage(
    @Body()
    body: {
      conversationId: number;
      sender: 'User' | 'Bot';
      messageType: 'text' | 'image' | 'audio';
      content: string;
    },
  ) {
    const savedMessage = await this.chatbotService.saveMessage(
      1,
      'User',
      'text',
      'hello',
    );
    return { success: true, savedMessage };
  }
  @Get('messages/:conversationId')
  async getMessages(@Param('conversationId') conversationId: number) {
    return this.chatbotService.getMessages(conversationId);
  }
  @Patch('message/:messageId')
  async updateMessage(@Param('messageId') messageId: string, @Body() body: { reaction: REACTION }) {
    return this.chatbotService.updateMessage(+messageId, body.reaction);
  }
  @Get('feedback/users')
  async getUserFeedback() {
    return this.chatbotService.getUserFeedback();
  }
    @Patch('message/:messageId')
  async toggleReaction(@Param('messageId') messageId: string, @Body() body: { reaction: REACTION }  )
 {
    return this.chatbotService.updateMessage(+messageId, body.reaction);
  }
}
