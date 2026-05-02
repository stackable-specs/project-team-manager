import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export function IsEndAfterStart(validationOptions?: ValidationOptions): PropertyDecorator {
  return function (object: object, propertyName: string | symbol) {
    registerDecorator({
      name: 'isEndAfterStart',
      target: (object as any).constructor,
      propertyName: propertyName as string,
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          if (!value) return true;
          const obj = args.object as { startsAt?: string };
          if (!obj.startsAt) return true;
          return new Date(value as string) > new Date(obj.startsAt);
        },
        defaultMessage(): string {
          return 'endsAt must be after startsAt';
        },
      },
    });
  };
}
