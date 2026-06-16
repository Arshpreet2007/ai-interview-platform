import { IsString, IsNotEmpty, IsIn, IsBoolean, IsOptional } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(['React', 'Node.js', 'Databases', 'System Design', 'HR', 'JavaScript', 'TypeScript', 'Python', 'DevOps'])
  category: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['easy', 'medium', 'hard'])
  difficulty: string;

  @IsBoolean()
  @IsOptional()
  useResume?: boolean;
}
