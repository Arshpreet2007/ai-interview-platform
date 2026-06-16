import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TwoFactorService } from './two-factor.service';
import { IsString, IsNotEmpty, Matches } from 'class-validator';

class VerifyTotpDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{6}$/, { message: 'Code must be exactly 6 digits' })
  token: string;
}

@Controller('auth/2fa')
export class TwoFactorController {
  constructor(private twoFactorService: TwoFactorService) {}

  @Post('setup')
  @UseGuards(AuthGuard('jwt'))
  setup(@Req() req: any) {
    return this.twoFactorService.generateSecret(req.user.sub);
  }

  @Post('verify')
  @UseGuards(AuthGuard('jwt'))
  verify(@Req() req: any, @Body() dto: VerifyTotpDto) {
    return this.twoFactorService.verifyAndEnable(req.user.sub, dto.token);
  }
}
