import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { TwoFactorModule } from './modules/two-factor/two-factor.module';
import { ResumeModule } from './modules/resume/resume.module';
import { AiModule } from './modules/ai/ai.module';
import { AdminModule } from "./modules/admin/admin.module";
import { SessionModule } from './modules/session/session.module';
import { TicketsModule } from './modules/tickets/tickets.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    TwoFactorModule,
    ResumeModule,
    AiModule,
    AdminModule, AdminModule, SessionModule,
    TicketsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
