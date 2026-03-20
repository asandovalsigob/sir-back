import { ValidationOptions, registerDecorator, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'isULID', async: false })
export class IsULIDConstraint implements ValidatorConstraintInterface {
  validate(value: any): boolean {
    if (typeof value !== 'string') {
      return false;
    }
    
    // ULID debe tener exactamente 26 caracteres
    if (value.length !== 26) {
      return false;
    }
    
    // ULID usa el alfabeto Crockford Base32
    const ulidRegex = /^[0-9A-Z]{26}$/;
    return ulidRegex.test(value);
  }

  defaultMessage(): string {
    return 'debe ser un ULID válido (26 caracteres alfanuméricos)';
  }
}

export function IsULID(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsULIDConstraint,
    });
  };
}
