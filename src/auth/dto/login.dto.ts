import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  email: string; // Mantiene el nombre 'email' pero acepta email o nombre_usuario

  @IsString()
  @IsNotEmpty()
  password: string;
}
