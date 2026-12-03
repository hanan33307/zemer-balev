import { z } from "zod";

// The update email that is being sent now, and the ones that were put away when a new one was started.
export const campaignSchema = z.object({
  id: z.string().default(""),
  rsvp: z.boolean().default(false),
  subject: z.string(),
  body: z.string(),
  sent: z.array(z.string()),
  // Empty for messages sent before the date was recorded.
  sentAt: z.string().default(""),
});

export type MailCampaign = z.infer<typeof campaignSchema>;

export const HISTORY_PREFIX = "history:";

export function parseCampaign(value: string): MailCampaign | null {
  try {
    const parsed = campaignSchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

// What to store when a message is put away; nothing when it never reached anyone.
export function archiveEntry(campaign: MailCampaign, now: string): MailCampaign | null {
  if (campaign.sent.length === 0) {
    return null;
  }
  return { ...campaign, sentAt: campaign.sentAt === "" ? now : campaign.sentAt };
}

export function newestFirst(campaigns: ReadonlyArray<MailCampaign>): Array<MailCampaign> {
  const ordered: Array<MailCampaign> = [];
  for (const campaign of campaigns) {
    const at = ordered.findIndex((other) => other.sentAt < campaign.sentAt);
    ordered.splice(at === -1 ? ordered.length : at, 0, campaign);
  }
  return ordered;
}
