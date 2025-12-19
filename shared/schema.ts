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

export const g5Job = mysqlTable("g5_job", {
  idx: serial("idx").primaryKey(),
  unid: varchar("unid", { length: 7 }).notNull().default(''),
  userid: varchar("userid", { length: 50 }).notNull().default(''),
  username: varchar("username", { length: 50 }).notNull().default(''),
  comid: varchar("comid", { length: 13 }).notNull().default(''),
  comname: varchar("comname", { length: 100 }).notNull().default(''),
  custid: varchar("custid", { length: 7 }).notNull().default(''),
  custname: varchar("custname", { length: 100 }).notNull().default(''),
  siteid: varchar("siteid", { length: 7 }).notNull().default(''),
  sitename: varchar("sitename", { length: 100 }).notNull().default(''),
  transid: varchar("transid", { length: 7 }).notNull().default(''),
  transname: varchar("transname", { length: 100 }).notNull().default(''),
  title: varchar("title", { length: 400 }).notNull().default(''),
  workcount: varchar("workcount", { length: 2 }).notNull().default(''),
  setcount: int("setcount").notNull().default(0),
  wfdate: varchar("wfdate", { length: 12 }).notNull().default(''),
  wtdate: varchar("wtdate", { length: 12 }).notNull().default(''),
  workdate: varchar("workdate", { length: 8 }).notNull().default(''),
  workclose: varchar("workclose", { length: 1 }).notNull().default('N'),
  addr1: varchar("addr1", { length: 100 }).notNull().default(''),
  addr2: varchar("addr2", { length: 100 }).notNull().default(''),
  latitude: varchar("latitude", { length: 20 }).notNull().default(''),
  longitude: varchar("longitude", { length: 20 }).notNull().default(''),
  paymoney: varchar("paymoney", { length: 8 }).notNull().default(''),
  paymethod: varchar("paymethod", { length: 2 }).notNull().default(''),
  con_age: varchar("con_age", { length: 1 }).notNull().default('N'),
  con_fromage: varchar("con_fromage", { length: 2 }).notNull().default(''),
  con_toage: varchar("con_toage", { length: 2 }).notNull().default(''),
  con_par: varchar("con_par", { length: 1 }).notNull().default('N'),
  con_blo: varchar("con_blo", { length: 1 }).notNull().default('Y'),
  con_sex: varchar("con_sex", { length: 1 }).notNull().default('A'),
  con_con: varchar("con_con", { length: 1 }).notNull().default('A'),
  con_bee: varchar("con_bee", { length: 1 }).notNull().default('N'),
  con_tax: varchar("con_tax", { length: 1 }).notNull().default('Y'),
  contact: varchar("contact", { length: 200 }).notNull().default(''),
  memo: varchar("memo", { length: 1000 }).notNull().default(''),
  status: varchar("status", { length: 1 }).notNull().default('A'),
  regdate: datetime("regdate").notNull().default(new Date()),
  distance: varchar("distance", { length: 45 }).notNull().default(''),
  mlevel: varchar("mlevel", { length: 1 }).notNull().default('5'),
  slevel: varchar("slevel", { length: 1 }).notNull().default('0'),
  limit_type: varchar("limit_type", { length: 1 }).notNull().default(''),
  postingdt: varchar("postingdt", { length: 12 }).notNull().default(''),
  sigungu: varchar("sigungu", { length: 5 }).notNull().default(''),
  mgrade: varchar("mgrade", { length: 1 }).notNull().default(''),
  sgrade: varchar("sgrade", { length: 1 }).notNull().default(''),
});

export const g5Work = mysqlTable("g5_work", {
  idx: serial("idx").primaryKey(),
  job: int("job").notNull().default(0),
  status: varchar("status", { length: 1 }).notNull().default(''),
});

export const insertJobSchema = createInsertSchema(g5Job);
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof g5Job.$inferSelect;

export const insertWorkSchema = createInsertSchema(g5Work);
export type InsertWork = z.infer<typeof insertWorkSchema>;
export type Work = typeof g5Work.$inferSelect;

export const g5Devinfo = mysqlTable("g5_devinfo", {
  device_id: varchar("device_id", { length: 100 }).notNull().default('').primaryKey(),
  fcm_token: varchar("fcm_token", { length: 200 }).notNull().default(''),
  userid: varchar("userid", { length: 50 }).notNull().default(''),
  passwd: varchar("passwd", { length: 45 }).notNull().default(''),
  login: varchar("login", { length: 1 }).notNull().default('Y'),
  lat: varchar("lat", { length: 20 }).notNull().default(''),
  lon: varchar("lon", { length: 20 }).notNull().default(''),
  platform: varchar("platform", { length: 20 }).notNull().default(''),
  app_version: varchar("app_version", { length: 45 }).notNull().default(''),
  updatedt: datetime("updatedt").notNull().default(new Date()),
  createddate: datetime("createddate").notNull().default(new Date()),
});

export type Devinfo = typeof g5Devinfo.$inferSelect;

export const g5License = mysqlTable("g5_license", {
  idx: serial("idx").primaryKey(),
  member_idx: int("member_idx").notNull(),
  documentType: varchar("documentType", { length: 30 }).notNull().default(''),
  licenseType: varchar("licenseType", { length: 30 }).notNull().default(''),
  number: varchar("number", { length: 50 }).notNull().default(''),
  name: varchar("name", { length: 100 }).notNull().default(''),
  personalId: varchar("personalId", { length: 20 }).notNull().default(''),
  address: varchar("address", { length: 200 }).notNull().default(''),
  issueDate: varchar("issueDate", { length: 10 }).notNull().default(''),
  authority: varchar("authority", { length: 100 }).notNull().default(''),
  expiryDate: varchar("expiryDate", { length: 10 }).notNull().default(''),
  visaStatus: varchar("visaStatus", { length: 50 }).notNull().default(''),
  nationality: varchar("nationality", { length: 50 }).notNull().default(''),
  gender: varchar("gender", { length: 1 }).notNull().default(''),
  birthDate: varchar("birthDate", { length: 10 }).notNull().default(''),
  representative: varchar("representative", { length: 50 }).notNull().default(''),
  businessType: varchar("businessType", { length: 50 }).notNull().default(''),
  businessCategory: varchar("businessCategory", { length: 50 }).notNull().default(''),
  openDate: varchar("openDate", { length: 10 }).notNull().default(''),
  trainingDate: varchar("trainingDate", { length: 10 }).notNull().default(''),
  trainingHours: varchar("trainingHours", { length: 20 }).notNull().default(''),
  imageUrl: varchar("imageUrl", { length: 255 }).notNull().default(''),
  confidence: decimal("confidence", { precision: 5, scale: 2 }).notNull().default('0.00'),
  createdAt: datetime("createdAt").notNull().default(new Date()),
});

export const insertLicenseSchema = createInsertSchema(g5License);
export type InsertLicense = z.infer<typeof insertLicenseSchema>;
export type License = typeof g5License.$inferSelect;

export const g5Notification = mysqlTable("g5_notification", {
  idx: serial("idx").primaryKey(),
  member_idx: int("member_idx").notNull(),
  title: varchar("title", { length: 200 }).notNull().default(''),
  body: text("body").notNull(),
  is_read: char("is_read", { length: 1 }).notNull().default('N'),
  created_at: datetime("created_at").notNull().default(new Date()),
});

export const insertNotificationSchema = createInsertSchema(g5Notification);
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof g5Notification.$inferSelect;
