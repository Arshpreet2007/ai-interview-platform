import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { authenticator } from 'otplib';
import * as qrcode from 'qrcode';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class TwoFactorService {
  private readonly encryptionKey: string;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    this.encryptionKey = this.config.get<string>('TWO_FACTOR_ENCRYPTION_KEY')!;
  }

  // Step 1: Generate secret + QR code
  async generateSecret(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');
    if (user.twoFactorEnabled)
      throw new BadRequestException('2FA already enabled');

    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(user.email, 'AI Interview', secret);
    const qrCodeDataUrl = await qrcode.toDataURL(otpauthUrl);

    // Store encrypted secret temporarily (not enabled yet)
    const encryptedSecret = this.encrypt(secret);
    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorSecret: encryptedSecret },
    });

    return {
      qrCode: qrCodeDataUrl,
      manualCode: secret,
    };
  }

  // Step 2: Verify code and enable 2FA
  async verifyAndEnable(userId: string, token: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.twoFactorSecret)
      throw new BadRequestException('2FA setup not started');
    if (user.twoFactorEnabled)
      throw new BadRequestException('2FA already enabled');

    const secret = this.decrypt(user.twoFactorSecret);
    const isValid = authenticator.verify({ token, secret });
    if (!isValid) throw new UnauthorizedException('Invalid code');

    // Generate 10 backup codes
    const rawCodes = Array.from({ length: 10 }, () =>
      crypto.randomBytes(4).toString('hex').toUpperCase(),
    );
    const hashedCodes = await Promise.all(
      rawCodes.map((code) => bcrypt.hash(code, 10)),
    );

    // Enable 2FA and store hashed backup codes
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { twoFactorEnabled: true },
      }),
      ...hashedCodes.map((codeHash) =>
        this.prisma.backupCode.create({
          data: { userId, codeHash },
        }),
      ),
    ]);

    return {
      message: '2FA enabled successfully',
      backupCodes: rawCodes, // shown once, never again
    };
  }

  // Step 3: Validate a TOTP code (used during login step 2)
  async validateToken(userId: string, token: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.twoFactorSecret || !user.twoFactorEnabled) return false;

    const secret = this.decrypt(user.twoFactorSecret);
    return authenticator.verify({ token, secret });
  }

  // Step 4: Validate a backup code (used during login step 2 as fallback)
  async validateBackupCode(userId: string, code: string): Promise<boolean> {
    const backupCodes = await this.prisma.backupCode.findMany({
      where: { userId, used: false },
    });

    for (const bc of backupCodes) {
      const match = await bcrypt.compare(code, bc.codeHash);
      if (match) {
        await this.prisma.backupCode.update({
          where: { id: bc.id },
          data: { used: true },
        });
        return true;
      }
    }
    return false;
  }

  private encrypt(text: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      Buffer.from(this.encryptionKey, 'hex'),
      iv,
    );
    const encrypted = Buffer.concat([cipher.update(text), cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
  }

  private decrypt(text: string): string {
    const [ivHex, encryptedHex] = text.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const encrypted = Buffer.from(encryptedHex, 'hex');
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.from(this.encryptionKey, 'hex'),
      iv,
    );
    return Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]).toString();
  }
}
