import { IsString, IsNotEmpty, IsIn } from 'class-validator';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['bug', 'feature', 'account', 'billing', 'other'])
  category: string;
}
