export type RsvpQuestionType = "dropdown" | "number" | "text" | "textarea" | "message";

export interface RsvpQuestion {
  id: string;
  type: RsvpQuestionType;
  label: string;
  required?: boolean;
  options?: string[];
}
