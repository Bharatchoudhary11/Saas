import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsPositive, IsString, Max, Min } from 'class-validator';

const SORTABLE_FIELDS = ['firstName', 'lastName', 'email', 'salary', 'createdAt'];
const SORT_DIRECTIONS = ['ASC', 'DESC'];

export class GetEmployeesQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @Max(100)
  limit = 10;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsString()
  @IsIn(SORTABLE_FIELDS)
  sortBy: string = 'createdAt';

  @IsOptional()
  @IsString()
  @IsIn(SORT_DIRECTIONS)
  order: 'ASC' | 'DESC' = 'ASC';
}
