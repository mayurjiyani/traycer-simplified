import { IsString, IsEnum, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CodeChangeDto {
  @IsString()
  filePath: string;

  @IsEnum(['create', 'modify', 'delete'])
  action: 'create' | 'modify' | 'delete';

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  description?: string;
}

export class VerifyCodeDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CodeChangeDto)
  codeChanges: CodeChangeDto[];
}
