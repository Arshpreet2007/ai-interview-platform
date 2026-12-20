import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RoadmapService } from './roadmap.service';
import { AiService } from '../ai/ai.service';

@Controller('roadmaps')
export class RoadmapController {
  constructor(
    private roadmapService: RoadmapService,
    private aiService: AiService,
  ) {}

  @Post('generate')
  @UseGuards(AuthGuard('jwt'))
  generate(@Body() body: { prompt: string }) {
    return this.aiService.generateJsonFromPrompt(body.prompt);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(
    @Body() dto: { topic: string; data: any; completed?: string[] },
    @Req() req: any,
  ) {
    return this.roadmapService.create(req.user.sub, dto);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  findAll(@Req() req: any) {
    return this.roadmapService.findAll(req.user.sub);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  update(
    @Param('id') id: string,
    @Body() dto: { completed: string[] },
    @Req() req: any,
  ) {
    return this.roadmapService.update(req.user.sub, id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  delete(@Param('id') id: string, @Req() req: any) {
    return this.roadmapService.delete(req.user.sub, id);
  }
}