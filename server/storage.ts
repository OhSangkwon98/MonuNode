// @ts-ignore
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { g5Member, g5Code, g5Job, g5License, g5Notification, type Member, type InsertMember, type Code, type InsertCode, type Job, type License, type InsertLicense, type Notification, type InsertNotification } from "@shared/schema";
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
  getCodeByGroupSeq(group: number, seq: number): Promise<Code | undefined>;
  getCode(idx: number): Promise<Code | undefined>;
  createCode(code: InsertCode): Promise<Code>;
  updateCode(idx: number, code: Partial<Code>): Promise<Code | undefined>;
  deleteCode(idx: number): Promise<boolean>;
  
  // Job methods
  getAllJobs(): Promise<Job[]>;
  getJobs(limit: number, offset: number): Promise<Job[]>;
  getJobsCount(): Promise<number>;
  getJobsByUserId(userId: string): Promise<Job[]>;
  getJobByIdx(idx: number): Promise<Job | undefined>;
  getJobsByMyWork(userId?: string): Promise<Job[]>;
  updateWorkStatus(jobIdx: number, status: string): Promise<boolean>;
  
  // 구인정보 (오늘 이후 승인된 일자리)
  getJobsStaff(limit: number, offset: number): Promise<{ jobs: Job[], total: number }>;
  // 구직정보 (승인된 모든 일자리, 선택적으로 userId로 필터링)
  getJobsSeek(limit: number, offset: number, userId?: string): Promise<{ jobs: Job[], total: number }>;
  // 나의모누 (내가 선택한 일자리)
  getJobsMy(userId: string, limit: number, offset: number): Promise<{ jobs: Job[], total: number }>;
  // 지원자 조회
  getJobApplicants(jobIdx: number): Promise<any[]>;

  // License methods
  createLicense(license: InsertLicense): Promise<License>;
  getLicense(idx: number): Promise<License | undefined>;
  getLicensesByMember(memberIdx: number): Promise<License[]>;
  deleteLicense(idx: number): Promise<boolean>;
  
  // Notification methods
  getNotificationsByMember(memberIdx: number): Promise<Notification[]>;
  markNotificationAsRead(idx: number): Promise<Notification | undefined>;
  getUnreadNotificationCount(memberIdx: number): Promise<number>;
  createNotification(notification: InsertNotification): Promise<Notification>;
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

  async getCodeByGroupSeq(group: number, seq: number): Promise<Code | undefined> {
    const [code] = await db.select().from(g5Code).where(sql`${g5Code.group} = ${group} AND ${g5Code.seq} = ${seq}`);
    return code;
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
    const result = await db.execute(sql`
      SELECT *, 
             DATE_FORMAT(regdate, '%y-%m-%d %H:%i') as regdate,
             (SELECT COUNT(*) FROM g5_work w WHERE w.job = g5_job.idx) as applicant_count
      FROM g5_job LIMIT ${limit} OFFSET ${offset}
    `);
    // @ts-ignore
    return result[0];
  }

  async getJobsCount(): Promise<number> {
    const result = await db.execute(sql`SELECT COUNT(*) as count FROM g5_job`);
    // @ts-ignore
    return result[0][0].count;
  }

  async getJobsByUserId(userId: string): Promise<Job[]> {
    const result = await db.execute(sql`
      SELECT *, 
             DATE_FORMAT(regdate, '%y-%m-%d %H:%i') as regdate,
             (SELECT COUNT(*) FROM g5_work w WHERE w.job = g5_job.idx) as applicant_count
      FROM g5_job WHERE userid = ${userId}
    `);
    // @ts-ignore
    return result[0];
  }

  async getJobByIdx(idx: number): Promise<Job | undefined> {
    const result = await db.execute(sql`
      SELECT *, 
             DATE_FORMAT(regdate, '%y-%m-%d %H:%i') as regdate,
             (SELECT COUNT(*) FROM g5_work w WHERE w.job = g5_job.idx) as applicant_count
      FROM g5_job WHERE idx = ${idx}
    `);
    // @ts-ignore
    return result[0][0];
  }

  async getJobsByComid(comid: string): Promise<Job[]> {
    const result = await db.execute(sql`
      SELECT *, 
             DATE_FORMAT(regdate, '%y-%m-%d %H:%i') as regdate,
             (SELECT COUNT(*) FROM g5_work w WHERE w.job = g5_job.idx) as applicant_count
      FROM g5_job WHERE comid = ${comid}
    `);
    // @ts-ignore
    return result[0];
  }

  async getJobsByComidNot(comid: string): Promise<Job[]> {
    const result = await db.execute(sql`
      SELECT *, 
             DATE_FORMAT(regdate, '%y-%m-%d %H:%i') as regdate,
             (SELECT COUNT(*) FROM g5_work w WHERE w.job = g5_job.idx) as applicant_count
      FROM g5_job WHERE comid != ${comid}
    `);
    // @ts-ignore
    return result[0];
  }

  async getJobsStaff(limit: number, offset: number): Promise<{ jobs: Job[], total: number }> {
    const today = new Date();
    const todayStr = today.getFullYear() + 
      String(today.getMonth() + 1).padStart(2, '0') + 
      String(today.getDate()).padStart(2, '0');
    
    const countResult = await db.execute(sql`
      SELECT COUNT(*) as count FROM g5_job 
      WHERE status = 'A' AND LEFT(wfdate, 8) >= ${todayStr}
    `);
    // @ts-ignore
    const total = countResult[0][0].count;
    
    const result = await db.execute(sql`
      SELECT *, 
             DATE_FORMAT(regdate, '%y-%m-%d %H:%i') as regdate,
             (SELECT COUNT(*) FROM g5_work w WHERE w.job = g5_job.idx) as applicant_count
      FROM g5_job 
      WHERE status = 'A' AND LEFT(wfdate, 8) >= ${todayStr}
      ORDER BY workclose ASC, wfdate DESC
      LIMIT ${limit} OFFSET ${offset}
    `);
    // @ts-ignore
    return { jobs: result[0], total };
  }

  async getJobsSeek(limit: number, offset: number, userId?: string): Promise<{ jobs: Job[], total: number }> {
    let whereClause = "j.status = 'A'";
    
    if (userId) {
      whereClause += ` AND j.userid = '${userId}'`;
    }
    
    const countResult = await db.execute(sql`
      SELECT COUNT(*) as count FROM g5_job j WHERE ${sql.raw(whereClause)}
    `);
    // @ts-ignore
    const total = countResult[0][0].count;
    
    const result = await db.execute(sql`
      SELECT j.*, 
             DATE_FORMAT(j.regdate, '%y-%m-%d %H:%i') as regdate,
             (SELECT COUNT(*) FROM g5_work w WHERE w.job = j.idx) as applicant_count
      FROM g5_job j
      WHERE ${sql.raw(whereClause)}
      ORDER BY j.wfdate DESC
      LIMIT ${limit} OFFSET ${offset}
    `);
    // @ts-ignore
    return { jobs: result[0], total };
  }

  async getJobsMy(userId: string, limit: number, offset: number): Promise<{ jobs: Job[], total: number }> {
    const countResult = await db.execute(sql`
      SELECT COUNT(*) as count FROM g5_job a
      LEFT OUTER JOIN g5_work b ON a.idx = b.job
      WHERE b.status IN ('S', 'R', 'O') AND b.userid = ${userId}
    `);
    // @ts-ignore
    const total = countResult[0][0].count;
    
    const result = await db.execute(sql`
      SELECT a.*, DATE_FORMAT(a.regdate, '%y-%m-%d %H:%i') as regdate FROM g5_job a
      LEFT OUTER JOIN g5_work b ON a.idx = b.job
      WHERE b.status IN ('S', 'R', 'O') AND b.userid = ${userId}
      ORDER BY a.wfdate DESC, a.idx DESC
      LIMIT ${limit} OFFSET ${offset}
    `);
    // @ts-ignore
    return { jobs: result[0], total };
  }

  async createJob(job: any): Promise<Job> {
    // Call stored procedure with 'CREATE' action
    // Helper function to convert null/undefined to empty string
    const n = (val: any) => val == null ? '' : val;
    
    // Extract hour and minute from wfdate (YYYYMMDDhhmm format)
    const wfdate = job.wfdate || '';
    const frhour = wfdate.slice(8, 10) || '00';
    const frmin = wfdate.slice(10, 12) || '00';
    
    // Extract hour and minute from wtdate (YYYYMMDDhhmm format)
    const wtdate = job.wtdate || '';
    const tohour = wtdate.slice(8, 10) || '00';
    const tomin = wtdate.slice(10, 12) || '00';
    
    // Extract workdate (YYYYMMDD format)
    const workdate = job.workdate || wfdate.slice(0, 8) || '';
    
    const result = await db.execute(sql`
      CALL sp_pro_job(
        'CREATE',
        '',
        ${n(job.userid)},
        ${n(job.title)},
        ${n(job.addr1)},
        ${n(job.addr2)},
        ${n(job.paymoney)},
        ${n(job.workcount)},
        ${n(job.paymethod)},
        ${n(job.con_age)},
        ${n(job.con_fromage)},
        ${n(job.con_toage)},
        ${n(job.con_par)},
        ${n(job.con_blo)},
        ${n(job.con_sex)},
        ${n(job.con_con)},
        ${n(job.con_bee)},
        ${n(job.con_tax)},
        ${n(job.contact)},
        ${n(job.memo)},
        ${n(job.status)},
        ${n(workdate)},
        ${n(frhour)},
        ${n(frmin)},
        ${n(tohour)},
        ${n(tomin)},
        ${n(job.mlevel)},
        ${n(job.slevel)},
        ${n(job.mgrade)},
        ${n(job.sgrade)}
      )
    `);
    
    // Fetch the created job
    const jobs = await this.getAllJobs();
    return jobs[jobs.length - 1];
  }

  async updateJob(idx: number, job: any): Promise<Job | undefined> {
    // Call stored procedure with 'update' or 'copy' action
    // Helper function to convert null/undefined to empty string
    const n = (val: any) => val == null ? '' : val;
    
    const { idx: _, regdate, _process, ...updateData } = job;
    const process = _process || 'UPDATE';
    
    // Extract hour and minute from wfdate (YYYYMMDDhhmm format)
    const wfdate = updateData.wfdate || '';
    const frhour = wfdate.slice(8, 10) || '00';
    const frmin = wfdate.slice(10, 12) || '00';
    
    // Extract hour and minute from wtdate (YYYYMMDDhhmm format)
    const wtdate = updateData.wtdate || '';
    const tohour = wtdate.slice(8, 10) || '00';
    const tomin = wtdate.slice(10, 12) || '00';
    
    // Extract workdate (YYYYMMDD format)
    const workdate = updateData.workdate || wfdate.slice(0, 8) || '';
    
    const result = await db.execute(sql`
      CALL sp_pro_job(
        ${process},
        ${idx},
        ${n(updateData.userid)},
        ${n(updateData.title)},
        ${n(updateData.addr1)},
        ${n(updateData.addr2)},
        ${n(updateData.paymoney)},
        ${n(updateData.workcount)},
        ${n(updateData.paymethod)},
        ${n(updateData.con_age)},
        ${n(updateData.con_fromage)},
        ${n(updateData.con_toage)},
        ${n(updateData.con_par)},
        ${n(updateData.con_blo)},
        ${n(updateData.con_sex)},
        ${n(updateData.con_con)},
        ${n(updateData.con_bee)},
        ${n(updateData.con_tax)},
        ${n(updateData.contact)},
        ${n(updateData.memo)},
        ${n(updateData.status)},
        ${n(workdate)},
        ${n(frhour)},
        ${n(frmin)},
        ${n(tohour)},
        ${n(tomin)},
        ${n(updateData.mlevel)},
        ${n(updateData.slevel)},
        ${n(updateData.mgrade)},
        ${n(updateData.sgrade)}
      )
    `);
    
    // Fetch the updated job
    const [jobData] = await db.select().from(g5Job).where(eq(g5Job.idx, idx));
    return jobData;
  }

  async deleteJob(idx: number): Promise<boolean> {
    // Fetch the job data first
    const [jobData] = await db.select().from(g5Job).where(eq(g5Job.idx, idx));
    if (!jobData) {
      return false;
    }
    
    // Helper function to convert null/undefined to empty string
    const n = (val: any) => val == null ? '' : val;
    
    // Call stored procedure with 'DELETE' action, same as UPDATE
    // Extract hour and minute from wfdate (YYYYMMDDhhmm format)
    const wfdate = jobData.wfdate || '';
    const frhour = wfdate.slice(8, 10) || '00';
    const frmin = wfdate.slice(10, 12) || '00';
    
    // Extract hour and minute from wtdate (YYYYMMDDhhmm format)
    const wtdate = jobData.wtdate || '';
    const tohour = wtdate.slice(8, 10) || '00';
    const tomin = wtdate.slice(10, 12) || '00';
    
    // Extract workdate (YYYYMMDD format)
    const workdate = jobData.workdate || wfdate.slice(0, 8) || '';
    
    const result = await db.execute(sql`
      CALL sp_pro_job(
        'DELETE',
        ${idx},
        ${n(jobData.userid)},
        ${n(jobData.title)},
        ${n(jobData.addr1)},
        ${n(jobData.addr2)},
        ${n(jobData.paymoney)},
        ${n(jobData.workcount)},
        ${n(jobData.paymethod)},
        ${n(jobData.con_age)},
        ${n(jobData.con_fromage)},
        ${n(jobData.con_toage)},
        ${n(jobData.con_par)},
        ${n(jobData.con_blo)},
        ${n(jobData.con_sex)},
        ${n(jobData.con_con)},
        ${n(jobData.con_bee)},
        ${n(jobData.con_tax)},
        ${n(jobData.contact)},
        ${n(jobData.memo)},
        ${n(jobData.status)},
        ${n(workdate)},
        ${n(frhour)},
        ${n(frmin)},
        ${n(tohour)},
        ${n(tomin)},
        ${n(jobData.mlevel)},
        ${n(jobData.slevel)},
        ${n(jobData.mgrade)},
        ${n(jobData.sgrade)}
      )
    `);
    return true;
  }

  async getJobsByMyWork(userId?: string): Promise<Job[]> {
    if (userId) {
      const result = await db.execute(sql`
        SELECT a.*, DATE_FORMAT(a.regdate, '%y-%m-%d %H:%i') as regdate FROM g5_job a
        LEFT OUTER JOIN g5_work b ON a.idx = b.job
        WHERE b.status IN ('S', 'R', 'O')
        AND b.userid = ${userId}
        ORDER BY a.workdate DESC, a.idx DESC
      `);
      // @ts-ignore
      return result[0] || [];
    }
    
    const result = await db.execute(sql`
      SELECT a.*, DATE_FORMAT(a.regdate, '%y-%m-%d %H:%i') as regdate FROM g5_job a
      LEFT OUTER JOIN g5_work b ON a.idx = b.job
      WHERE b.status IN ('S', 'R', 'O')
      ORDER BY a.workdate DESC, a.idx DESC
    `);
    // @ts-ignore
    return result[0] || [];
  }

  async updateWorkStatus(jobIdx: number, status: string): Promise<boolean> {
    const result = await db.execute(sql`
      UPDATE g5_work SET status = ${status} WHERE job = ${jobIdx}
    `);
    return true;
  }

  async getJobApplicants(jobIdx: number): Promise<any[]> {
    const result = await db.execute(sql`
      SELECT 
        w.idx,
        w.userid,
        w.status,
        w.regdate,
        m.mb_hp,
        COALESCE(m.mb_nick, m.mb_name, w.userid) as username
      FROM g5_work w
      LEFT JOIN g5_member m ON m.mb_id = w.userid
      WHERE w.job = ${jobIdx}
      ORDER BY w.regdate DESC
    `);
    // @ts-ignore
    return result[0] || [];
  }

  // License implementation
  async createLicense(insertLicense: InsertLicense): Promise<License> {
    const [result] = await db.insert(g5License).values(insertLicense);
    const [license] = await db.select().from(g5License).where(eq(g5License.idx, result.insertId));
    return license;
  }

  async getLicense(idx: number): Promise<License | undefined> {
    const [license] = await db.select().from(g5License).where(eq(g5License.idx, idx));
    return license;
  }

  async getLicensesByMember(memberIdx: number): Promise<License[]> {
    return await db.select().from(g5License).where(eq(g5License.member_idx, memberIdx));
  }

  async deleteLicense(idx: number): Promise<boolean> {
    await db.delete(g5License).where(eq(g5License.idx, idx));
    return true;
  }

  // Notification implementation
  async getNotificationsByMember(memberIdx: number): Promise<Notification[]> {
    return await db.select().from(g5Notification).where(eq(g5Notification.member_idx, memberIdx)).orderBy(desc(g5Notification.created_at));
  }

  async markNotificationAsRead(idx: number): Promise<Notification | undefined> {
    await db.update(g5Notification).set({ is_read: 'Y' }).where(eq(g5Notification.idx, idx));
    const [notification] = await db.select().from(g5Notification).where(eq(g5Notification.idx, idx));
    return notification;
  }

  async getUnreadNotificationCount(memberIdx: number): Promise<number> {
    const result = await db.execute(sql`
      SELECT COUNT(*) as count FROM g5_notification WHERE member_idx = ${memberIdx} AND is_read = 'N'
    `);
    // @ts-ignore
    return result[0][0].count;
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [result] = await db.insert(g5Notification).values(notification);
    const [createdNotification] = await db.select().from(g5Notification).where(eq(g5Notification.idx, result.insertId));
    return createdNotification;
  }
}

export const storage = new DatabaseStorage();
