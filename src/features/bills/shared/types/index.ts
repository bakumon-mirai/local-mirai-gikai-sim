export type BillStatusEnum =
  | "submitted"
  | "in_committee"
  | "reported"
  | "plenary_session"
  | "approved"
  | "rejected"
  | "withdrawn"
  | "continuing";

export type BillPublishStatus = "draft" | "coming_soon" | "published";
export type BillPublishStatusEnum = BillPublishStatus;
