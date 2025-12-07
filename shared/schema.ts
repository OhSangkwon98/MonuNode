import { mysqlTable, serial, varchar, char, datetime, decimal, tinyint, text, int } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const g5Code = mysqlTable("g5_code", {
  idx: serial("idx").primaryKey(),
  group: int("group").notNull().default(0),
  code: varchar("code", { length: 8 }).notNull().default(''),
  codenm: varchar("codenm", { length: 20 }).notNull().default(''),
  codeval: varchar("codeval", { length: 10 }).notNull().default(''),
  seq: int("seq").notNull().default(0),
  used: char("used", { length: 1 }).notNull().default('Y'),
});

export const insertCodeSchema = createInsertSchema(g5Code);
export type InsertCode = z.infer<typeof insertCodeSchema>;
export type Code = typeof g5Code.$inferSelect;

export const g5Member = mysqlTable("g5_member", {
  idx: serial("idx").primaryKey(),
  mb_id: varchar("mb_id", { length: 20 }).notNull().default('').unique(),
  mb_password: varchar("mb_password", { length: 255 }).notNull().default(''),
  mb_name: varchar("mb_name", { length: 30 }).notNull().default(''),
  mb_nick: varchar("mb_nick", { length: 255 }).notNull().default(''),
  mb_sex: char("mb_sex", { length: 1 }).notNull().default('M'),
  mb_personid: varchar("mb_personid", { length: 13 }).notNull().default(''),
  mb_hp: varchar("mb_hp", { length: 11 }).notNull().default(''),
  mb_zip: char("mb_zip", { length: 5 }).notNull().default(''),
  mb_addr1: varchar("mb_addr1", { length: 100 }).notNull().default(''),
  mb_addr2: varchar("mb_addr2", { length: 100 }).notNull().default(''),
  mb_sigungu: varchar("mb_sigungu", { length: 5 }).notNull().default(''),
  mb_datetime: datetime("mb_datetime").notNull().default(new Date()), // Default logic might need adjustment
  mb_leave: varchar("mb_leave", { length: 8 }).notNull().default(''),
  mb_type: varchar("mb_type", { length: 1 }).notNull().default('U'),
  mb_comid: varchar("mb_comid", { length: 7 }).notNull().default(''),
  mb_bank: varchar("mb_bank", { length: 3 }).notNull().default(''),
  mb_bankno: varchar("mb_bankno", { length: 20 }).notNull().default(''),
  mb_bankuser: varchar("mb_bankuser", { length: 30 }).notNull().default(''),
  mb_appr: varchar("mb_appr", { length: 1 }).notNull().default('N'),
  mb_level: decimal("mb_level", { precision: 4, scale: 2 }).notNull().default('5.00'),
  mb_country: char("mb_country", { length: 1 }).notNull().default('L'),
  mb_adv: varchar("mb_adv", { length: 1 }).notNull().default(''),
  mb_adv_etc: varchar("mb_adv_etc", { length: 100 }).notNull().default(''),
  mb_unid: varchar("mb_unid", { length: 7 }).notNull().default(''),
  mb_wrkcnt: tinyint("mb_wrkcnt").notNull().default(0),
});

export const insertMemberSchema = createInsertSchema(g5Member);
export type InsertMember = z.infer<typeof insertMemberSchema>;
export type Member = typeof g5Member.$inferSelect;
