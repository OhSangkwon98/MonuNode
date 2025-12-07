// @ts-ignore
import { db } from "./db";
import { eq } from "drizzle-orm";
import { g5Member, type Member, type InsertMember } from "@shared/schema";

export interface IStorage {
  // New methods for Member
  getMember(id: string): Promise<Member | undefined>;
  createMember(member: InsertMember): Promise<Member>;
}

export class DatabaseStorage implements IStorage {
  // Member implementation
  async getMember(mb_id: string): Promise<Member | undefined> {
    const [member] = await db.select().from(g5Member).where(eq(g5Member.mb_id, mb_id));
    return member;
  }

  async createMember(insertMember: InsertMember): Promise<Member> {
    const [result] = await db.insert(g5Member).values(insertMember);
    
    // Use insertId to fetch the created member
    const [member] = await db.select().from(g5Member).where(eq(g5Member.idx, result.insertId));
    return member;
  }
}

export const storage = new DatabaseStorage();
