import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

function isULID(value: string): boolean {
  // ULID: 26 chars, Crockford's Base32 (0-9A-HJKMNP-TV-Z), no I/L/O/U
  return /^[0-9A-HJKMNP-TV-Z]{26}$/i.test(value);
}

@Injectable()
export class ParseULIDPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isULID(value)) {
      throw new BadRequestException('Validation failed (ULID is expected)');
    }
    return value;
  }
}
