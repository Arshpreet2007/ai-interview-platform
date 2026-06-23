import { Controller, Post, Get, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post('conversations')
  @UseGuards(AuthGuard('jwt'))
  createConversation(@Body() body: { subject: string }, @Req() req: any) {
    return this.chatService.createConversation(req.user.sub, body.subject);
  }

  @Get('conversations')
  @UseGuards(AuthGuard('jwt'))
  getConversations(@Req() req: any) {
    return this.chatService.getConversations(req.user.sub);
  }

  @Get('conversations/:id')
  @UseGuards(AuthGuard('jwt'))
  getConversation(@Param('id') id: string, @Req() req: any) {
    return this.chatService.getConversation(id, req.user.sub);
  }

  @Post('conversations/:id/messages')
  @UseGuards(AuthGuard('jwt'))
  sendMessage(
    @Param('id') id: string,
    @Body() body: { content: string },
    @Req() req: any,
  ) {
    return this.chatService.sendMessage(req.user.sub, id, body.content);
  }

  @Get('admin/conversations')
  getAdminConversations() {
    return this.chatService.getAdminConversations();
  }
}
