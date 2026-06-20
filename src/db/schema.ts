import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean, pgEnum } from 'drizzle-orm/pg-core';

export const roleEnum = pgEnum('role', ['admin', 'manager', 'editor', 'user']);

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  role: roleEnum('role').default('user').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const programs = pgTable('programs', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  sourceUrl: text('source_url').notNull(),
  thumbnail: text('thumbnail'),
  category: text('category'),
  duration: integer('duration'), // duration in seconds
  createdAt: timestamp('created_at').defaultNow(),
});

export const schedules = pgTable('schedules', {
  id: serial('id').primaryKey(),
  programId: integer('program_id').references(() => programs.id).notNull(),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const tickers = pgTable('tickers', {
  id: serial('id').primaryKey(),
  message: text('message').notNull(),
  isBreaking: boolean('is_breaking').default(false).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const ads = pgTable('ads', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  url: text('url').notNull(),
  adType: text('ad_type').notNull(), // preroll, midroll
  duration: integer('duration').notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const programsRelations = relations(programs, ({ many }) => ({
  schedules: many(schedules),
}));

export const schedulesRelations = relations(schedules, ({ one }) => ({
  program: one(programs, {
    fields: [schedules.programId],
    references: [programs.id],
  }),
}));
