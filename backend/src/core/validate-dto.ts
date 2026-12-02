import { plainToInstance } from "class-transformer";
import { validate, type ValidationError } from "class-validator";
import { BadRequestException } from "@/core/http-exception.js";
import type { Constructor } from "@/core/metadata.js";

interface FieldError {
  field: string;
  messages: string[];
}

function flatten(errors: ValidationError[], parent = ""): FieldError[] {
  return errors.flatMap((e) => {
    const field = parent ? `${parent}.${e.property}` : e.property;
    const own = e.constraints ? [{ field, messages: Object.values(e.constraints) }] : [];
    return [...own, ...flatten(e.children ?? [], field)];
  });
}

export async function validateDto<T extends object>(
  cls: Constructor<T>,
  data: unknown,
): Promise<T> {
  const plain =
    typeof data === "object" && data !== null && !Array.isArray(data) ? data : {};
  const instance = plainToInstance(cls, plain);

  const errors = await validate(instance, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  if (errors.length > 0) {
    throw new BadRequestException("Validation failed", flatten(errors));
  }
  return instance;
}