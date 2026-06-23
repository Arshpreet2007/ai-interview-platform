import {
  IsString,
  IsNotEmpty,
  IsUUID,
  MinLength,
  MaxLength,
} from 'class-validator';

export class SubmitAnswerDto {
  @IsUUID()
  @IsNotEmpty()
  questionId: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10, { message: 'Answer must be at least 10 characters' })
  @MaxLength(5000, { message: 'Answer must be 5000 characters or fewer' })
  answer: string;
}
