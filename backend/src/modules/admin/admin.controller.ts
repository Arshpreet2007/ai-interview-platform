import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards, Req, ForbiddenException,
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
  async getUsers(@Req() req: any) {
    this.assertAdmin(req);
    return this.adminService.getUsers();
  }

  @Get('stats')
  async getStats(@Req() req: any) {
    this.assertAdmin(req);
    return this.adminService.getStats();
  }

  // ── Categories ──────────────────────────────────────────────────

  @Get('categories')
  async getCategories(@Req() req: any) {
    this.assertAdmin(req);
    return this.adminService.getCategories();
  }

  @Post('categories')
  async createCategory(@Req() req: any, @Body() body: { name: string; icon?: string; order?: number }) {
    this.assertAdmin(req);
    return this.adminService.createCategory(body);
  }

  @Patch('categories/:id')
  async updateCategory(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { name?: string; icon?: string; order?: number; isActive?: boolean },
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

  // ── Analytics ───────────────────────────────────────────────────

  @Get('analytics')
  async getAnalytics(@Req() req: any) {
    this.assertAdmin(req);
    return this.adminService.getAnalytics();
  }
}
