export type QuestionType = "general" | "representative";

export type GeneralQuestionTopic = {
  title: string;
  question_summary: string;
  answer_summary: string;
  answerer_role: string;
  answerer_name: string;
  block_summary?: string | null;
};

export type GeneralQuestion = {
  id: string;
  council_session_id: string;
  questioner_name: string;
  questioner_party: string | null;
  questioner_number: number | null;
  question_type: QuestionType;
  session_day: number | null;
  question_order: number | null;
  summary: string | null;
  topics: GeneralQuestionTopic[];
  source_url: string | null;
  publish_status: "draft" | "published";
  created_at: string;
  updated_at: string;
};
