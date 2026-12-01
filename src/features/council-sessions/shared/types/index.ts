export type DateRange = {
  from: string;
  to: string;
};

export type SessionMilestones = {
  representativeQuestions?: DateRange | null;
  generalQuestions?: DateRange | null;
  standingCommittees?: DateRange | null;
  billVote?: string | null;
};

export type CouncilSession = {
  id: string;
  name: string;
  slug: string | null;
  council_url: string | null;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  schedule_milestones: SessionMilestones | null;
  created_at: string;
  updated_at: string;
};

export type PastCouncilSession = CouncilSession & {
  hasBills: boolean;
  hasQuestions: boolean;
};
