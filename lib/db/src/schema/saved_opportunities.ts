import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const savedOpportunitiesTable = pgTable("saved_opportunities", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  opportunityId: text("opportunity_id").notNull(),
  opportunityType: text("opportunity_type").notNull(),
  title: text("title").notNull(),
  organization: text("organization").notNull(),
  savedAt: timestamp("saved_at").defaultNow().notNull(),
});

export const insertSavedOpportunitySchema = createInsertSchema(savedOpportunitiesTable).omit({ id: true, savedAt: true });
export type InsertSavedOpportunity = z.infer<typeof insertSavedOpportunitySchema>;
export type SavedOpportunity = typeof savedOpportunitiesTable.$inferSelect;
