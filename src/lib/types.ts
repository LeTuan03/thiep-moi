export type RecipientType = "company" | "individual";

export interface CompanyRecord {
  id: string;
  slug: string;
  prefixLine: string;
  name: string;
  invitationCount: number;
  individualCount: number;
  companyInvitationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyInput {
  slug: string;
  prefixLine: string;
  name: string;
}

export interface InvitationRecipient {
  recipientType: RecipientType;
  salutation: string;
  prefixLine: string;
  displayName: string;
  subtitle: string;
  companyPrefixLine?: string;
  companyName?: string;
  companyDisplayName?: string;
  invitationLine: string;
}

export interface InvitationRecord extends InvitationRecipient {
  id: string;
  slug: string;
  companyId: string | null;
  companyPrefixLine: string;
  companyName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InvitationInput {
  companyId: string | null;
  slug: string;
  recipientType: RecipientType;
  salutation: string;
  prefixLine: string;
  displayName: string;
  subtitle: string;
  invitationLine: string;
  isActive: boolean;
}
