// @ts-ignore
import { db } from "./db";
import { eq } from "drizzle-orm";
import { g5Member, g5Code, type Member, type InsertMember, type Code, type InsertCode } from "@shared/schema";
import { sql } from "drizzle-orm";

export interface IStorage {
  // Member methods
  getMember(id: string): Promise<Member | undefined>;
  getAllMembers(): Promise<Member[]>;
  createMember(member: InsertMember): Promise<Member>;
  updateMember(idx: number, member: Partial<Member>): Promise<Member | undefined>;
  
  // Code methods
  getCodesByGroup(group: number): Promise<Code[]>;
  getCode(idx: number): Promise<Code | undefined>;
  createCode(code: InsertCode): Promise<Code>;
  updateCode(idx: number, code: Partial<Code>): Promise<Code | undefined>;
  deleteCode(idx: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Member implementation
  async getMember(mb_id: string): Promise<Member | undefined> {
    const [member] = await db.select().from(g5Member).where(eq(g5Member.mb_id, mb_id));
    return member;
  }

  async getAllMembers(): Promise<Member[]> {
    return await db.select().from(g5Member);
  }

  async createMember(insertMember: InsertMember): Promise<Member> {
    const [result] = await db.insert(g5Member).values(insertMember);
    
    // Use insertId to fetch the created member
    const [member] = await db.select().from(g5Member).where(eq(g5Member.idx, result.insertId));
    return member;
  }

  async updateMember(idx: number, updates: Partial<Member>): Promise<Member | undefined> {
    await db.update(g5Member).set(updates).where(eq(g5Member.idx, idx));
    const [member] = await db.select().from(g5Member).where(eq(g5Member.idx, idx));
    return member;
  }

  // Code implementation
  async getCodesByGroup(group: number): Promise<Code[]> {
    return await db.select().from(g5Code).where(eq(g5Code.group, group));
  }

  async getCode(idx: number): Promise<Code | undefined> {
    const [code] = await db.select().from(g5Code).where(eq(g5Code.idx, idx));
    return code;
  }

  async createCode(insertCode: InsertCode): Promise<Code> {
    const [result] = await db.insert(g5Code).values(insertCode);
    
    // Use insertId to fetch the created code
    const [code] = await db.select().from(g5Code).where(eq(g5Code.idx, result.insertId));
    return code;
  }

  async updateCode(idx: number, updates: Partial<Code>): Promise<Code | undefined> {
    await db.update(g5Code).set(updates).where(eq(g5Code.idx, idx));
    return this.getCode(idx);
  }

  async deleteCode(idx: number): Promise<boolean> {
    const result = await db.delete(g5Code).where(eq(g5Code.idx, idx));
    return true;
  }
}

export const storage = new DatabaseStorage();
