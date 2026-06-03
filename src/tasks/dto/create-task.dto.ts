import { IsString, IsOptional, IsIn, MinLength, MaxLength } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  description?: string = '';

  @IsOptional()
  @IsIn(['low', 'medium', 'high'])
  priority?: string = 'medium';
}
