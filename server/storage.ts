// @ts-ignore
import { db } from "./db";
import { eq } from "drizzle-orm";
import { g5Member, g5Code, g5Job, type Member, type InsertMember, type Code, type InsertCode, type Job } from "@shared/schema";
import { sql } from "drizzle-orm";

export interface IStorage {
  // Member methods
  getMember(id: string): Promise<Member | undefined>;
  getAllMembers(): Promise<Member[]>;
  getMembers(limit: number, offset: number): Promise<Member[]>;
  getMembersCount(): Promise<number>;
  createMember(member: InsertMember): Promise<Member>;
  updateMember(idx: number, member: Partial<Member>): Promise<Member | undefined>;
  
  // Code methods
  getCodesByGroup(group: number): Promise<Code[]>;
  getCode(idx: number): Promise<Code | undefined>;
  createCode(code: InsertCode): Promise<Code>;
  updateCode(idx: number, code: Partial<Code>): Promise<Code | undefined>;
  deleteCode(idx: number): Promise<boolean>;
  
  // Job methods
  getAllJobs(): Promise<Job[]>;
  getJobs(limit: number, offset: number): Promise<Job[]>;
  getJobsCount(): Promise<number>;
  getJobsByUserId(userId: string): Promise<Job[]>;
}

export class DatabaseStorage implements IStorage {
  // Helper method to generate next mb_unid
  private async generateNextMbUnid(): Promise<string> {
    try {
      // Get the max mb_unid from database
      const result = await db.select().from(g5Member).orderBy(sql`CAST(SUBSTRING(${g5Member.mb_unid}, 2) AS UNSIGNED) DESC`).limit(1);
      
      if (result.length === 0) {
        // First member
        return 'N000001';
      }
      
      const lastMbUnid = result[0].mb_unid;
      // Extract number from format like N000001
      const numberPart = parseInt(lastMbUnid.substring(1), 10);
      const nextNumber = numberPart + 1;
      
      // Format as N followed by 6 digits
      return 'N' + String(nextNumber).padStart(6, '0');
    } catch (error) {
      console.error('Error generating mb_unid:', error);
      // Fallback: return N000001
      return 'N000001';
    }
  }

  // Member implementation
  async getMember(mb_id: string): Promise<Member | undefined> {
    const [member] = await db.select().from(g5Member).where(eq(g5Member.mb_id, mb_id));
    return member;
  }

  async getAllMembers(): Promise<Member[]> {
    return await db.select().from(g5Member);
  }

  async getMembers(limit: number, offset: number): Promise<Member[]> {
    return await db.select().from(g5Member).limit(limit).offset(offset);
  }

  async getMembersCount(): Promise<number> {
    const result = await db.execute(sql`SELECT COUNT(*) as count FROM g5_member`);
    // @ts-ignore
    return result[0][0].count;
  }

  async createMember(insertMember: InsertMember): Promise<Member> {
    // Auto-generate mb_unid if not provided
    const mb_unid = await this.generateNextMbUnid();
    
    const [result] = await db.insert(g5Member).values({
      ...insertMember,
      mb_unid
    });
    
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

  // Job implementation
  async getAllJobs(): Promise<Job[]> {
    return await db.select().from(g5Job);
  }

  async getJobs(limit: number, offset: number): Promise<Job[]> {
    return await db.select().from(g5Job).limit(limit).offset(offset);
  }

  async getJobsCount(): Promise<number> {
    const result = await db.execute(sql`SELECT COUNT(*) as count FROM g5_job`);
    // @ts-ignore
    return result[0][0].count;
  }

  async getJobsByUserId(userId: string): Promise<Job[]> {
    return await db.select().from(g5Job).where(eq(g5Job.userid, userId));
  }

  async getJobsByComid(comid: string): Promise<Job[]> {
    return await db.select().from(g5Job).where(eq(g5Job.comid, comid));
  }

  async getJobsByComidNot(comid: string): Promise<Job[]> {
    return await db.select().from(g5Job).where(sql`${g5Job.comid} != ${comid}`);
  }

  async createJob(job: any): Promise<Job> {
    // Call stored procedure with 'create' action
    const result = await db.execute(sql`
      CALL sp_pro_job(
        'create',
        NULL,
        ${job.unid},
        ${job.userid},
        ${job.username},
        ${job.comid},
        ${job.comname},
        ${job.custid},
        ${job.custname},
        ${job.siteid},
        ${job.sitename},
        ${job.transid},
        ${job.transname},
        ${job.title},
        ${job.workcount},
        ${job.setcount},
        ${job.wfdate},
        ${job.wtdate},
        ${job.workdate},
        ${job.workclose},
        ${job.addr1},
        ${job.addr2},
        ${job.latitude},
        ${job.longitude},
        ${job.paymoney},
        ${job.paymethod},
        ${job.con_age},
        ${job.con_fromage},
        ${job.con_toage},
        ${job.con_par},
        ${job.con_blo},
        ${job.con_sex},
        ${job.con_con},
        ${job.con_bee},
        ${job.con_tax},
        ${job.contact},
        ${job.memo},
        ${job.status},
        ${job.distance},
        ${job.mlevel},
        ${job.slevel},
        ${job.limit_type},
        ${job.postingdt},
        ${job.sigungu},
        ${job.mgrade},
        ${job.sgrade}
      )
    `);
    
    // Fetch the created job
    const jobs = await this.getAllJobs();
    return jobs[jobs.length - 1];
  }

  async updateJob(idx: number, job: any): Promise<Job | undefined> {
    // Call stored procedure with 'update' action
    const { idx: _, regdate, ...updateData } = job;
    
    const result = await db.execute(sql`
      CALL sp_pro_job(
        'update',
        ${idx},
        ${updateData.unid},
        ${updateData.userid},
        ${updateData.username},
        ${updateData.comid},
        ${updateData.comname},
        ${updateData.custid},
        ${updateData.custname},
        ${updateData.siteid},
        ${updateData.sitename},
        ${updateData.transid},
        ${updateData.transname},
        ${updateData.title},
        ${updateData.workcount},
        ${updateData.setcount},
        ${updateData.wfdate},
        ${updateData.wtdate},
        ${updateData.workdate},
        ${updateData.workclose},
        ${updateData.addr1},
        ${updateData.addr2},
        ${updateData.latitude},
        ${updateData.longitude},
        ${updateData.paymoney},
        ${updateData.paymethod},
        ${updateData.con_age},
        ${updateData.con_fromage},
        ${updateData.con_toage},
        ${updateData.con_par},
        ${updateData.con_blo},
        ${updateData.con_sex},
        ${updateData.con_con},
        ${updateData.con_bee},
        ${updateData.con_tax},
        ${updateData.contact},
        ${updateData.memo},
        ${updateData.status},
        ${updateData.distance},
        ${updateData.mlevel},
        ${updateData.slevel},
        ${updateData.limit_type},
        ${updateData.postingdt},
        ${updateData.sigungu},
        ${updateData.mgrade},
        ${updateData.sgrade}
      )
    `);
    
    // Fetch the updated job
    const [jobData] = await db.select().from(g5Job).where(eq(g5Job.idx, idx));
    return jobData;
  }

  async deleteJob(idx: number): Promise<boolean> {
    // Call stored procedure with 'delete' action
    const result = await db.execute(sql`
      CALL sp_pro_job('delete', ${idx})
    `);
    return true;
  }
}

export const storage = new DatabaseStorage();
