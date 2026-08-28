import { Module } from '@nestjs/common';
import { PrismaModule, PrismaService } from 'nestjs-prisma';
import { UsersModule } from './users/users.module';
import { AppService } from './app.service';
import { AppController } from './app.controller';
import { FarmsModule } from './farms/farms.module';
import { ChatbotModule } from './chatbot/chatbot.module';
import { ConversationsModule } from './conversations/conversations.module';
import { AlertsModule } from './alerts/alerts.module';
import { DiseasesModule } from './diseases/diseases.module';
import { GoalsModule } from './goals/goals.module';
import { PredictionsModule } from './predictions/predictions.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { CropsModule } from './crops/crops.module';
import { IrrigationModule } from './irrigation/irrigation.module';
import { AuthModule } from './auth/auth.module';
import { DiseaseCropsModule } from './disease-crops/disease-crops.module';
import { SubstancesModule } from './substances/substances.module';
import { WeathersModule } from './weathers/weathers.module';
import { SatelliteImagesModule } from './satellite-images/satellite-images.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { MailModule } from './mail/mail.module';
import { RecommendationFeedbacksModule } from './recommendation-feedbacks/recommendation-feedbacks.module';

@Module({
  imports: [
    PrismaModule.forRoot({
      isGlobal: true, 
    }),
      ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),  // This is where your static files will live
      serveRoot: '/static',  // This is the URL path you'll use to access static files
    }),
    AuthModule,
    UsersModule,
    FarmsModule,
    ChatbotModule,
    ConversationsModule,
    AlertsModule,
    DiseasesModule,
    GoalsModule,
    PredictionsModule,
    RecommendationsModule,
    CropsModule,
    IrrigationModule,
    DiseaseCropsModule,
    SubstancesModule,
    WeathersModule,
    SatelliteImagesModule,
    MailModule,
    RecommendationFeedbacksModule
  ],
  controllers : [],
  providers : [PrismaService]
})
export class AppModule {}
