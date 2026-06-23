import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { TwoFactorModule } from './modules/two-factor/two-factor.module';
import { ResumeModule } from './modules/resume/resume.module';
import { AiModule } from './modules/ai/ai.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AdminModule } from './modules/admin/admin.module';
import { SessionModule } from './modules/session/session.module';
import { TicketsModule } from './modules/tickets/tickets.module';
import { RoadmapModule } from './modules/roadmap/roadmap.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ChatModule } from './modules/chat/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    TwoFactorModule,
    ResumeModule,
    AiModule,
    AdminModule,
    NotificationsModule,
    SessionModule,
    TicketsModule,
    RoadmapModule,
    CategoriesModule,
    ChatModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
