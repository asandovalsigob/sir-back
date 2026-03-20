import {
  IsString,
  IsNumberString,
  IsBoolean,
  IsOptional,
  IsInt,
} from 'class-validator';

export class TransactionInformationDto {
  @IsOptional() @IsString() id?: string; // ← Agregada
  @IsString() affiliation: string;
  @IsNumberString() amount: string;
  @IsString() applicationLabel: string;
  @IsString() arqc: string;
  @IsString() aid: string;
  @IsNumberString() authAmount: string;
  @IsString() authCode: string;
  @IsString() bankName: string;
  @IsString() bin: string;
  @IsString() cardExpDate: string;
  @IsString() cardNumber: string;
  @IsOptional() @IsString() cardType?: string; // ← Agregada
  @IsString() cardTypeName: string;
  @IsString() cityName: string;
  @IsString() responseCode: string;
  @IsString() folioNumber: string;
  @IsBoolean() hasPin: boolean;
  @IsOptional() @IsString() hexSign?: string; // ← Agregada
  @IsOptional() @IsString() internalNumber?: string;
  @IsInt() isQps: number;
  @IsBoolean() isRePrint: boolean;
  @IsString() moduleCharge: string;
  @IsString() moduleLote: string;
  @IsString() customerName: string;
  @IsString() terminalId: string;
  @IsString() orderId: string;
  @IsString() preAuth: string;
  @IsInt() preStatus: number;
  @IsString() promotion: string;
  @IsString() rePrintDate: string;
  @IsString() rePrintMark: string;
  @IsString() reprintModule: string;
  @IsString() rrnNumber: string;
  @IsString() sdkVersion: string;
  @IsString() spanRoute: string;
  @IsString() storeId: string;
  @IsString() storeName: string;
  @IsString() streetName: string;
  @IsOptional() @IsString() tableId?: string;
  @IsNumberString() tipAmount: string;
  @IsNumberString() tipLessAmount: string;
  @IsString() transDate: string;
  @IsString() transType: string;
  @IsString() transactionCertificate: string;
  @IsOptional() @IsString() transactionId?: string; // ← Agregada
  @IsString() message: string;
  @IsBoolean() success: boolean;
}
