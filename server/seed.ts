import { db } from "./db";
import { sql } from "drizzle-orm";
import { storage } from "./storage";

async function seed() {
  console.log("Checking database connection and tables...");
  try {
    // Ensure table exists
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
    console.log("Table g5_member checked/created.");

    // Check if we have data
    const [countResult] = await db.execute(sql`SELECT count(*) as count FROM g5_member`);
    // @ts-ignore
    const count = countResult[0].count;
    console.log(`Current member count: ${count}`);

    if (count == 0) {
      console.log("Seeding initial data...");
      const now = new Date();
      
      const sampleUsers = [
        { mb_id: 'admin01', mb_password: 'password123', mb_name: '김관리', mb_nick: '슈퍼관리자', mb_type: 'A', mb_level: '10.00' },
        { mb_id: 'admin02', mb_password: 'password123', mb_name: '이운영', mb_nick: '시스템운영', mb_type: 'A', mb_level: '9.00' },
        { mb_id: 'user01', mb_password: 'password123', mb_name: '홍길동', mb_nick: '길동이', mb_type: 'U', mb_level: '1.00' },
        { mb_id: 'user02', mb_password: 'password123', mb_name: '김철수', mb_nick: '철수', mb_type: 'U', mb_level: '2.00' },
        { mb_id: 'oper01', mb_password: 'password123', mb_name: '박운영', mb_nick: '매니저1', mb_type: 'J', mb_level: '5.00' },
        { mb_id: 'oper02', mb_password: 'password123', mb_name: '최지원', mb_nick: '매니저2', mb_type: 'J', mb_level: '5.00' },
        { mb_id: 'partner01', mb_password: 'password123', mb_name: '강협력', mb_nick: '파트너사1', mb_type: 'H', mb_level: '3.00' },
        { mb_id: 'partner02', mb_password: 'password123', mb_name: '조상생', mb_nick: '파트너사2', mb_type: 'H', mb_level: '3.00' },
        { mb_id: 'leave01', mb_password: 'password123', mb_name: '나탈퇴', mb_nick: '떠난사람', mb_type: 'E', mb_level: '0.00' },
        { mb_id: 'leave02', mb_password: 'password123', mb_name: '장삭제', mb_nick: '삭제됨', mb_type: 'E', mb_level: '0.00' },
      ];

      for (const u of sampleUsers) {
        // @ts-ignore
        await storage.createMember({
          ...u,
          mb_datetime: now,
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
          mb_unid: '',
          mb_wrkcnt: 0
        });
      }
      console.log("Seeding completed.");
    } else {
      console.log("Data already exists, skipping seed.");
    }
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seed();
