import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SessionService } from './session.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';
@Controller('sessions')
export class SessionController {
  constructor(private sessionService: SessionService) {}
  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() dto: CreateSessionDto, @Req() req: any) {
    return this.sessionService.create(req.user.sub, dto);
  }
  @Post(':id/answers')
  @UseGuards(AuthGuard('jwt'))
  submitAnswer(
    @Param('id') id: string,
    @Body() dto: SubmitAnswerDto,
    @Req() req: any,
  ) {
    return this.sessionService.submitAnswer(req.user.sub, id, dto);
  }
  @Get()
  @UseGuards(AuthGuard('jwt'))
  getSessions(@Req() req: any) {
    return this.sessionService.getSessions(req.user.sub);
  }
  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  getSession(@Param('id') id: string, @Req() req: any) {
    return this.sessionService.getSession(req.user.sub, id);
  }
}
