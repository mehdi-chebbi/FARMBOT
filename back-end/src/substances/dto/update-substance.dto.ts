import { PartialType } from '@nestjs/swagger';
import { CreateSubstanceDto } from './create-substance.dto';

export class UpdateSubstanceDto extends PartialType(CreateSubstanceDto) {}
