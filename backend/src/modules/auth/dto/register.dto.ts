import {
  IsEmail,
  IsString,
  IsNotEmpty,
  IsBoolean,
  MinLength,
  MaxLength,
  Matches,
  Equals,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(50)
  @Matches(/^[a-zA-Z\s'\-]+$/, {
    message:
      'Full name may only contain letters, spaces, hyphens and apostrophes',
  })
  @Transform(({ value }) => value?.trim())
  fullName: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(254)
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(72)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d\s]).*$/, {
    message:
      'Password must contain at least one uppercase, one lowercase, one digit, and one symbol',
  })
  @Matches(/^\S.*\S$|^\S$/, {
    message: 'Password must not have leading or trailing spaces',
  })
  password: string;

  @IsBoolean()
  @Equals(true, { message: 'You must accept the terms and conditions' })
  acceptTerms: boolean;
}
