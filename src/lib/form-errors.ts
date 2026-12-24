import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import { ApiError } from "@/lib/api-error";
import { errorMessage, fieldMessage } from "@/lib/error-messages";

/** Puts what the server refused next to each field, or above the button when it is not about one. */
export function showFormError<Values extends FieldValues>(
  form: UseFormReturn<Values>,
  error: unknown,
  fields: FieldPath<Values>[],
): void {
  const codes = error instanceof ApiError ? error.body.fields : {};
  const refused = fields.filter((field) => codes[field]);

  for (const field of refused) {
    form.setError(field, { message: fieldMessage(codes[field]) });
  }
  if (refused.length > 0) form.setFocus(refused[0]);
  else form.setError("root", { message: errorMessage(error) });
}
