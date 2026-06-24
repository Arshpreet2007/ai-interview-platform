import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(AuthGuard('jwt'))
export class AdminController {
  constructor(private adminService: AdminService) {}

  private assertAdmin(req: any) {
    if (req.user.role !== 'admin') throw new ForbiddenException('Admins only');
  }

  @Get('users')
  async getUsers(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('search') search?: string,
  ) {
    this.assertAdmin(req);
    return this.adminService.getUsers({
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      search,
    });
  }

  @Get('stats')
  async getStats(
    @Req() req: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    this.assertAdmin(req);
    return this.adminService.getStats({ from, to });
  }

  // ── Categories ──────────────────────────────────────────────────

  @Get('categories')
  async getCategories(@Req() req: any) {
    this.assertAdmin(req);
    return this.adminService.getCategories();
  }

  @Post('categories')
  async createCategory(
    @Req() req: any,
    @Body() body: { name: string; icon?: string; order?: number },
  ) {
    this.assertAdmin(req);
    return this.adminService.createCategory(body);
  }

  @Patch('categories/:id')
  async updateCategory(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    body: { name?: string; icon?: string; order?: number; isActive?: boolean },
  ) {
    this.assertAdmin(req);
    return this.adminService.updateCategory(id, body);
  }

  @Delete('categories/:id')
  async deleteCategory(@Req() req: any, @Param('id') id: string) {
    this.assertAdmin(req);
    return this.adminService.deleteCategory(id);
  }

  // ── Activity Logs ───────────────────────────────────────────────

  @Get('activity-logs')
  async getActivityLogs(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('type') type?: string,
  ) {
    this.assertAdmin(req);
    return this.adminService.getActivityLogs({
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      type,
    });
  }

  // ── Tickets ────────────────────────────────────────────────────

  @Get('tickets')
  async getTickets(@Req() req: any) {
    this.assertAdmin(req);
    return this.adminService.getTickets();
  }

  @Post('tickets/:id/reply')
  async replyToTicket(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { message: string },
  ) {
    this.assertAdmin(req);
    return this.adminService.replyToTicket(id, req.user.sub, body.message);
  }

  @Patch('tickets/:id/status')
  async updateTicketStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    this.assertAdmin(req);
    return this.adminService.updateTicketStatus(id, body.status);
  }

  // ── Analytics ───────────────────────────────────────────────────

  @Get('analytics')
  async getAnalytics(
    @Req() req: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    this.assertAdmin(req);
    return this.adminService.getAnalytics({ from, to });
  }
  @Get('users/:id')
async getUserDetail(@Req() req: any, @Param('id') id: string) {
  this.assertAdmin(req);
  return this.adminService.getUserDetail(id);
}
@Patch('users/:id')
async updateUser(
  @Req() req: any,
  @Param('id') id: string,
  @Body() body: { name?: string; email?: string; role?: string; status?: string },
) {
  this.assertAdmin(req);
  return this.adminService.updateUser(id, body);
}

@Patch('users/:id/suspend')
async suspendUser(@Req() req: any, @Param('id') id: string) {
  this.assertAdmin(req);
  return this.adminService.suspendUser(id);
}

@Delete('users/:id')
async deleteUser(@Req() req: any, @Param('id') id: string) {
  this.assertAdmin(req);
  return this.adminService.deleteUser(id);
}

}
