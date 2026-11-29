import { failure, stamp } from "@/mocks/booking-access";
import { saveMockRecords } from "@/mocks/db";
import { signInputSchema, type IssuedForm } from "@/schemas/forms";

export const REQUIRED_MESSAGE = "Answer every required question.";
export const SIGNATURE_MESSAGE = "Add a drawn signature or a typed name.";
export const GUARDIAN_MESSAGE = "A guardian is required for a client under 18.";

export function isMinor(value: string, today = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) {
    return false;
  }
  let age = today.getFullYear() - year;
  const beforeBirthday = today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day);
  if (beforeBirthday) {
    age -= 1;
  }
  return age < 18;
}

export function signIssued(form: IssuedForm, body: unknown, currentVersion: number) {
  if (form.signedAt && form.signature) {
    return { data: form.id };
  }
  if (form.versionNumber < currentVersion) {
    return failure("VALIDATION", "This form is outdated. A new signature is required.", { version: ["outdated"] });
  }
  const parsed = signInputSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", REQUIRED_MESSAGE, { form: ["invalid"] });
  }
  const answers = new Map(parsed.data.answers.map((item) => [item.fieldId, item.value.trim()]));
  const missing = form.fields.some((field) => field.required && field.purpose !== "guardian" && field.type !== "signature" && !answers.get(field.id));
  const signature = parsed.data.signature;
  const signer = parsed.data.signer.trim();
  const drawn = signature?.method === "drawn" && signature.data.startsWith("data:");
  const typed = signature?.method === "typed" && signature.data.trim().length > 0;
  const problems: string[] = [];
  if (missing) {
    problems.push(REQUIRED_MESSAGE);
  }
  if ((!drawn && !typed) || !signer) {
    problems.push(SIGNATURE_MESSAGE);
  }
  const dob = form.fields.find((field) => field.purpose === "dateOfBirth");
  const minor = dob ? isMinor(answers.get(dob.id) ?? "") : false;
  if (minor && form.fields.some((field) => field.purpose === "guardian" && !answers.get(field.id))) {
    problems.push(GUARDIAN_MESSAGE);
  }
  if (problems.length > 0 || !signature) {
    return failure("VALIDATION", problems.join(" ") || SIGNATURE_MESSAGE, { form: problems });
  }
  form.answers = form.fields.filter((field) => field.type !== "signature").map((field) => ({ fieldId: field.id, value: answers.get(field.id) ?? "" }));
  form.signature = { method: drawn ? "drawn" : "typed", data: signature.data.trim(), signer };
  form.signedAt = stamp();
  saveMockRecords();
  return { data: form.id };
}
