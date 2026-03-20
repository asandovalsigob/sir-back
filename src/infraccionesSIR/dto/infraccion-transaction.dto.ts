import { Type } from 'class-transformer';
import {
  ValidateNested,
  IsArray,
  IsInt,
  IsString,
  IsDecimal,
  IsNumberString,
} from 'class-validator';
import { TransactionInformationDto } from './transaction-information.dto';

export class InfraccionTransactionDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TransactionInformationDto)
  transaction_information: TransactionInformationDto[];

  @IsInt()
  infraccionID: number;
  @IsNumberString()
  importe_sin_redondeo: string;
}
