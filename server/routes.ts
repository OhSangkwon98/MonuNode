import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { sql } from "drizzle-orm";
import { g5Member, g5Code, g5Job } from "@shared/schema";

async function seedDatabase() {
  try {
    // Check if table exists (simple check by trying to count)
    // Or just rely on "IF NOT EXISTS" in CREATE TABLE if we were running raw SQL.
    // But we are using Drizzle. 
    // The user provided a raw CREATE TABLE statement. Let's run it to be sure.
    
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS \`g5_code\` (
        \`idx\` int(11) NOT NULL AUTO_INCREMENT COMMENT '시스템 자동증가',
        \`group\` int(2) NOT NULL DEFAULT '0' COMMENT '그룹코드',
        \`code\` varchar(8) NOT NULL DEFAULT '' COMMENT '그룹코드의 서브코드',
        \`codenm\` varchar(20) NOT NULL DEFAULT '' COMMENT '코드영칭',
        \`codeval\` varchar(10) NOT NULL DEFAULT '' COMMENT '서브코드 값',
        \`seq\` int(2) NOT NULL DEFAULT '0' COMMENT '그룹코드별 순서',
        \`used\` varchar(1) NOT NULL DEFAULT 'Y' COMMENT '사용여부 사용 Y, 미사용 N',
        PRIMARY KEY (\`idx\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS \`g5_job\` (
        \`idx\` int(11) NOT NULL AUTO_INCREMENT COMMENT '자동생성 idx',
        \`unid\` varchar(7) NOT NULL DEFAULT '' COMMENT '등록자 unid',
        \`userid\` varchar(50) NOT NULL DEFAULT '' COMMENT '등록자 id',
        \`username\` varchar(50) NOT NULL DEFAULT '' COMMENT '사용자명',
        \`comid\` varchar(13) NOT NULL DEFAULT '' COMMENT '구인대표업체id',
        \`comname\` varchar(100) NOT NULL DEFAULT '' COMMENT '구인업체명',
        \`custid\` varchar(7) NOT NULL DEFAULT '' COMMENT '거래처',
        \`custname\` varchar(100) NOT NULL DEFAULT '' COMMENT '거래처명',
        \`siteid\` varchar(7) NOT NULL DEFAULT '' COMMENT '거래처현장',
        \`sitename\` varchar(100) NOT NULL DEFAULT '' COMMENT '거래처현장명',
        \`transid\` varchar(7) NOT NULL DEFAULT '',
        \`transname\` varchar(100) NOT NULL DEFAULT '',
        \`title\` varchar(400) NOT NULL DEFAULT '' COMMENT '제목',
        \`workcount\` varchar(2) NOT NULL DEFAULT '' COMMENT '구직인원',
        \`setcount\` int(11) NOT NULL DEFAULT '0',
        \`wfdate\` varchar(12) NOT NULL DEFAULT '' COMMENT '시작년월일시분',
        \`wtdate\` varchar(12) NOT NULL DEFAULT '' COMMENT '종료년월일시분',
        \`workdate\` varchar(8) NOT NULL DEFAULT '' COMMENT '작업일자',
        \`workclose\` varchar(1) NOT NULL DEFAULT 'N' COMMENT '작업인원 완료여부 Y',
        \`addr1\` varchar(100) NOT NULL DEFAULT '',
        \`addr2\` varchar(100) NOT NULL DEFAULT '',
        \`latitude\` varchar(20) NOT NULL DEFAULT '' COMMENT '위도',
        \`longitude\` varchar(20) NOT NULL DEFAULT '' COMMENT '경도',
        \`paymoney\` varchar(8) NOT NULL DEFAULT '' COMMENT '임금',
        \`paymethod\` varchar(2) NOT NULL DEFAULT '' COMMENT '임금지불방법',
        \`con_age\` varchar(1) NOT NULL DEFAULT 'N' COMMENT '나이제한여부',
        \`con_fromage\` varchar(2) NOT NULL DEFAULT '' COMMENT '나이제한시작',
        \`con_toage\` varchar(2) NOT NULL DEFAULT '' COMMENT '나이제한종료',
        \`con_par\` varchar(1) NOT NULL DEFAULT 'N' COMMENT '주차가능여부',
        \`con_blo\` varchar(1) NOT NULL DEFAULT 'Y' COMMENT '혈압',
        \`con_sex\` varchar(1) NOT NULL DEFAULT 'A' COMMENT '성별 A(모두) ,M(남), W(여)',
        \`con_con\` varchar(1) NOT NULL DEFAULT 'A' COMMENT '국적 A(모두), L(내국), F(외국)',
        \`con_bee\` varchar(1) NOT NULL DEFAULT 'N' COMMENT '식비지원여부',
        \`con_tax\` varchar(1) NOT NULL DEFAULT 'Y' COMMENT '세금포함',
        \`contact\` varchar(200) NOT NULL DEFAULT '' COMMENT '구인자연락처',
        \`memo\` varchar(1000) NOT NULL DEFAULT '' COMMENT '내용설명',
        \`status\` varchar(1) NOT NULL DEFAULT 'A' COMMENT '문서상태 W(승인대기),A(승인),D(삭제)',
        \`regdate\` datetime NOT NULL DEFAULT '0000-00-00 00:00:00' COMMENT '등록일',
        \`distance\` varchar(45) NOT NULL DEFAULT '',
        \`mlevel\` varchar(1) NOT NULL DEFAULT '5',
        \`slevel\` varchar(1) NOT NULL DEFAULT '0',
        \`limit_type\` varchar(1) NOT NULL DEFAULT '' COMMENT '구인등록시 구직자가 신규자 무관, 기존출력자 우선 First, 기존출력자만 Limit',
        \`postingdt\` varchar(12) NOT NULL DEFAULT '' COMMENT '게시시간',
        \`sigungu\` varchar(5) NOT NULL DEFAULT '',
        \`mgrade\` varchar(1) NOT NULL DEFAULT '',
        \`sgrade\` varchar(1) NOT NULL DEFAULT '',
        PRIMARY KEY (\`idx\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS \`g5_member\` (
        \`idx\` int(11) NOT NULL AUTO_INCREMENT COMMENT '시스템 자동증가 ',
        \`mb_id\` varchar(20) NOT NULL DEFAULT '' COMMENT '사용자 아이디',
        \`mb_password\` varchar(255) NOT NULL DEFAULT '' COMMENT '사용자 비밀번호',
        \`mb_name\` varchar(30) NOT NULL DEFAULT '' COMMENT '사용자 이름',
        \`mb_nick\` varchar(255) NOT NULL DEFAULT '' COMMENT '사용자 이름 닉네임',
        \`mb_sex\` char(1) NOT NULL DEFAULT 'M' COMMENT '성별 남성=M, 여성=F',
        \`mb_personid\` varchar(13) NOT NULL DEFAULT '' COMMENT '주민번호 숫자만',
        \`mb_hp\` varchar(11) NOT NULL DEFAULT '' COMMENT '휴대폰번호 숫자만',
        \`mb_zip\` char(5) NOT NULL DEFAULT '' COMMENT '우편번호',
        \`mb_addr1\` varchar(100) NOT NULL DEFAULT '' COMMENT '주소',
        \`mb_addr2\` varchar(100) NOT NULL DEFAULT '' COMMENT '나머지 주소',
        \`mb_sigungu\` varchar(5) NOT NULL DEFAULT '' COMMENT '시군구 코드',
        \`mb_datetime\` datetime NOT NULL DEFAULT '0000-00-00 00:00:00' COMMENT '회원가입 년월일시',
        \`mb_leave\` varchar(8) NOT NULL DEFAULT '' COMMENT '회원 탈퇴 년월일',
        \`mb_type\` varchar(1) NOT NULL DEFAULT 'U' COMMENT '사용자 유형 ''U'' 일반사용자, ''A'' 관리자,''J'' 운영회원, ''H'' 협력점',
        \`mb_comid\` varchar(7) NOT NULL DEFAULT '' COMMENT '회사아이디',
        \`mb_bank\` varchar(3) NOT NULL DEFAULT '' COMMENT '은행코드',
        \`mb_bankno\` varchar(20) NOT NULL DEFAULT '' COMMENT '은행이름',
        \`mb_bankuser\` varchar(30) NOT NULL DEFAULT '' COMMENT '계좌명의자',
        \`mb_appr\` varchar(1) NOT NULL DEFAULT 'N' COMMENT '승인여부 : 승인대기(N), 승인(Y),중지(S), 탈퇴요청(E)',
        \`mb_level\` decimal(4,2) NOT NULL DEFAULT '5.00' COMMENT '사용자 Application 레벨',
        \`mb_country\` char(1) NOT NULL DEFAULT 'L' COMMENT '내국인 L, 외국인 F',
        \`mb_adv\` varchar(1) NOT NULL DEFAULT '' COMMENT '가입경로',
        \`mb_adv_etc\` varchar(100) NOT NULL DEFAULT '' COMMENT '가입경로 기타인경우',
        \`mb_unid\` varchar(7) NOT NULL DEFAULT '' COMMENT '회원가입시 N+6자리 순차적으로 부여',
        \`mb_wrkcnt\` tinyint(4) NOT NULL DEFAULT '0' COMMENT '출역 횟수',
        PRIMARY KEY (\`idx\`),
        UNIQUE KEY \`mb_id\` (\`mb_id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
    `);

    // Check and seed code data if table is empty
    try {
      const [codeCountResult] = await db.execute(sql`SELECT count(*) as count FROM g5_code`);
      // @ts-ignore
      const codeCount = codeCountResult[0].count;
      
      if (codeCount == 0) {
        console.log("Seeding g5_code table...");
        const sampleCodes = [
          // Group 0: 성별
          { group: 0, code: '0', codenm: '성별', codeval: '', seq: 0, used: 'Y' },
          { group: 0, code: 'M', codenm: '남', codeval: 'M', seq: 1, used: 'Y' },
          { group: 0, code: 'F', codenm: '여', codeval: 'F', seq: 2, used: 'Y' },
          
          // Group 1: 국적
          { group: 1, code: '0', codenm: '국적', codeval: '', seq: 0, used: 'Y' },
          { group: 1, code: 'L', codenm: '내국인', codeval: 'L', seq: 1, used: 'Y' },
          { group: 1, code: 'F', codenm: '외국인', codeval: 'F', seq: 2, used: 'Y' },
          
          // Group 99: 시스템 설정
          { group: 99, code: '0', codenm: '시스템', codeval: '', seq: 0, used: 'Y' },
          { group: 99, code: '1', codenm: '페이지 크기', codeval: '10', seq: 1, used: 'Y' },
        ];

        for (const code of sampleCodes) {
          await storage.createCode(code);
        }
        console.log("g5_code table seeded successfully.");
      }
    } catch (error) {
      console.error("Error seeding g5_code:", error);
    }

    // Check if we have member data
    const [countResult] = await db.execute(sql`SELECT count(*) as count FROM g5_member`);
    // @ts-ignore
    const count = countResult[0].count;

    if (count == 0) {
      console.log("Seeding g5_member table...");
      const now = new Date();
      
      const sampleUsers = [
        // Admin (A)
        { mb_id: 'admin01', mb_password: 'password123', mb_name: '김관리OK', mb_nick: '슈퍼관리자', mb_type: 'A', mb_level: '10.00' },
        { mb_id: 'admin02', mb_password: 'password123', mb_name: '이운영', mb_nick: '시스템운영', mb_type: 'A', mb_level: '9.00' },
        
        // User (U)
        { mb_id: 'user01', mb_password: 'password123', mb_name: '홍길동', mb_nick: '길동이', mb_type: 'U', mb_level: '1.00' },
        { mb_id: 'user02', mb_password: 'password123', mb_name: '김철수', mb_nick: '철수', mb_type: 'U', mb_level: '2.00' },
        
        // Operator (J)
        { mb_id: 'oper01', mb_password: 'password123', mb_name: '박운영', mb_nick: '매니저1', mb_type: 'J', mb_level: '5.00' },
        { mb_id: 'oper02', mb_password: 'password123', mb_name: '최지원', mb_nick: '매니저2', mb_type: 'J', mb_level: '5.00' },
        
        // Partner (H)
        { mb_id: 'partner01', mb_password: 'password123', mb_name: '강협력', mb_nick: '파트너사1', mb_type: 'H', mb_level: '3.00' },
        { mb_id: 'partner02', mb_password: 'password123', mb_name: '조상생', mb_nick: '파트너사2', mb_type: 'H', mb_level: '3.00' },
        
        // Withdrawn (E)
        { mb_id: 'leave01', mb_password: 'password123', mb_name: '나탈퇴', mb_nick: '떠난사람', mb_type: 'E', mb_level: '0.00' },
        { mb_id: 'leave02', mb_password: 'password123', mb_name: '장삭제', mb_nick: '삭제됨', mb_type: 'E', mb_level: '0.00' },
      ];

      for (const u of sampleUsers) {
        // @ts-ignore
        await storage.createMember({
          ...u,
          mb_datetime: now,
          // Fill required fields with defaults
          mb_sex: 'M',
          mb_personid: '',
          mb_hp: '',
          mb_zip: '',
          mb_addr1: '',
          mb_addr2: '',
          mb_sigungu: '',
          mb_leave: '',
          mb_comid: '',
          mb_bank: '',
          mb_bankno: '',
          mb_bankuser: '',
          mb_appr: 'Y',
          mb_country: 'L',
          mb_adv: '',
          mb_adv_etc: '',
          mb_wrkcnt: 0
        });
      }
      console.log("Database seeded successfully.");
    } else {
      // Update existing members without mb_unid
      try {
        console.log("Updating existing members with mb_unid...");
        await db.execute(sql`UPDATE \`g5_member\` SET \`mb_unid\` = CONCAT('N', LPAD(\`idx\`, 6, '0')) WHERE \`mb_unid\` = ''`);
        console.log("Existing members updated with mb_unid.");
      } catch (error) {
        console.error("Error updating existing members mb_unid:", error);
      }
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Seed DB on startup
  seedDatabase();

  app.post("/api/login", async (req, res) => {
    try {
      const { mb_id, mb_password } = req.body;
      
      if (!mb_id || !mb_password) {
        return res.status(400).json({ message: "아이디와 비밀번호를 입력해주세요." });
      }

      const member = await storage.getMember(mb_id);

      if (!member) {
        return res.status(401).json({ message: "존재하지 않는 아이디입니다." });
      }

      // Simple password check (plaintext as per mock requirements)
      if (member.mb_password !== mb_password) {
        return res.status(401).json({ message: "비밀번호가 일치하지 않습니다." });
      }

      // Return the member data (excluding sensitive info if needed, but for now sending all)
      res.json(member);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "로그인 처리 중 오류가 발생했습니다." });
    }
  });

  // Member management APIs
  app.get("/api/members", async (req, res) => {
    try {
      const members = await storage.getAllMembers();
      res.json(members);
    } catch (error) {
      console.error("Get members error:", error);
      res.status(500).json({ message: "회원을 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.post("/api/members", async (req, res) => {
    try {
      const member = await storage.createMember(req.body);
      res.status(201).json(member);
    } catch (error) {
      console.error("Create member error:", error);
      res.status(500).json({ message: "회원을 생성하는 중 오류가 발생했습니다." });
    }
  });

  app.patch("/api/members/:idx", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      const updated = await storage.updateMember(idx, req.body);
      if (!updated) {
        return res.status(404).json({ message: "회원을 찾을 수 없습니다." });
      }
      res.json(updated);
    } catch (error) {
      console.error("Update member error:", error);
      res.status(500).json({ message: "회원을 수정하는 중 오류가 발생했습니다." });
    }
  });

  // Code management APIs
  app.get("/api/codes/parent", async (req, res) => {
    try {
      // Get all codes where code='0'
      const codes = await db.select().from(g5Code).where(sql`${g5Code.code} = '0'`);
      res.json(codes);
    } catch (error) {
      console.error("Get parent codes error:", error);
      res.status(500).json({ message: "코드를 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/codes/group/:group/children", async (req, res) => {
    try {
      const group = parseInt(req.params.group);
      // Get all codes where group matches and code != '0'
      const codes = await db.select().from(g5Code).where(sql`${g5Code.group} = ${group} AND ${g5Code.code} != '0'`);
      res.json(codes);
    } catch (error) {
      console.error("Get child codes error:", error);
      res.status(500).json({ message: "코드를 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/codes/group/:group", async (req, res) => {
    try {
      const group = parseInt(req.params.group);
      const codes = await storage.getCodesByGroup(group);
      res.json(codes);
    } catch (error) {
      console.error("Get codes error:", error);
      res.status(500).json({ message: "코드를 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.post("/api/codes", async (req, res) => {
    try {
      const code = await storage.createCode(req.body);
      res.status(201).json(code);
    } catch (error) {
      console.error("Create code error:", error);
      res.status(500).json({ message: "코드를 생성하는 중 오류가 발생했습니다." });
    }
  });

  app.patch("/api/codes/:idx", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      const updated = await storage.updateCode(idx, req.body);
      if (!updated) {
        return res.status(404).json({ message: "코드를 찾을 수 없습니다." });
      }
      res.json(updated);
    } catch (error) {
      console.error("Update code error:", error);
      res.status(500).json({ message: "코드를 수정하는 중 오류가 발생했습니다." });
    }
  });

  app.delete("/api/codes/:idx", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      const deleted = await storage.deleteCode(idx);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Delete code error:", error);
      res.status(500).json({ message: "코드를 삭제하는 중 오류가 발생했습니다." });
    }
  });

  // Config APIs
  app.get("/api/config/page-size", async (req, res) => {
    try {
      const codes = await db.select().from(g5Code).where(sql`${g5Code.group} = 99 AND ${g5Code.code} = '1'`);
      if (codes.length > 0) {
        const pageSize = parseInt(codes[0].codeval) || 10;
        res.json({ pageSize });
      } else {
        res.json({ pageSize: 10 });
      }
    } catch (error) {
      console.error("Get page size error:", error);
      res.json({ pageSize: 10 });
    }
  });

  // Job APIs
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getAllJobs();
      res.json(jobs);
    } catch (error) {
      console.error("Get jobs error:", error);
      res.status(500).json({ message: "구인 정보를 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/jobs/user/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const jobs = await storage.getJobsByUserId(userId);
      res.json(jobs);
    } catch (error) {
      console.error("Get jobs by user error:", error);
      res.status(500).json({ message: "구인 정보를 불러오는 중 오류가 발생했습니다." });
    }
  });

  return httpServer;
}
