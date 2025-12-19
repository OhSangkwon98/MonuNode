import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { sql, eq } from "drizzle-orm";
import { g5Member, g5Code, g5Job, g5Work, g5Devinfo, g5Notification } from "@shared/schema";
import * as admin from "firebase-admin";
import multer from "multer";
import * as fs from "fs/promises";
import { performOCR } from "./ocr";
import crypto from "crypto";

// SHA256 해싱 함수
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
});

// SMS 발송 함수
// SMS_MODE 환경변수: 'real' = 실제 Aligo SMS 발송, 그 외 = 모의 구현
async function sendAligoSMS(receiver: string, msg: string): Promise<{ success: boolean; message: string }> {
  const smsMode = process.env.SMS_MODE || 'mock';
  
  // 모의 구현 모드 - 콘솔에 출력만 함 (현재 기본값)
  if (smsMode !== 'real') {
    console.log(`[SMS Mock] 수신자: ${receiver}, 메시지: ${msg}`);
    return { success: true, message: "SMS 발송 완료 (테스트 모드)" };
  }

  // 실제 Aligo SMS 발송 (SMS_MODE=real 일 때 활성화)
  const userId = process.env.ALIGO_USER_ID;
  const apiKey = process.env.ALIGO_API_KEY;
  const sender = process.env.ALIGO_SENDER || '01000000000';

  if (!userId || !apiKey) {
    console.log(`[SMS] Aligo 설정 없음 - 모의 모드로 전환`);
    console.log(`[SMS Mock] 수신자: ${receiver}, 메시지: ${msg}`);
    return { success: true, message: "SMS 발송 완료 (테스트 모드)" };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('user_id', userId);
    formData.append('key', apiKey);
    formData.append('sender', sender);
    formData.append('receiver', receiver);
    formData.append('msg', msg);

    const response = await fetch('https://apis.aligo.in/send/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      console.error('[Aligo SMS Error] HTTP Status:', response.status);
      return { success: false, message: `SMS 발송 실패 (HTTP ${response.status})` };
    }

    const responseText = await response.text();
    let result: any;
    
    try {
      result = JSON.parse(responseText);
    } catch {
      const params = new URLSearchParams(responseText);
      result = {
        result_code: params.get('result_code') || '-1',
        message: params.get('message') || responseText,
      };
    }
    
    console.log('[Aligo SMS Response]', result);

    if (result.result_code === '1' || result.result_code === 1) {
      return { success: true, message: "SMS 발송 완료" };
    } else {
      const errorMsg = result.message || "SMS 발송 실패";
      console.error('[Aligo SMS Error]', errorMsg);
      return { success: false, message: errorMsg };
    }
  } catch (error) {
    console.error('[Aligo SMS Error]', error);
    return { success: false, message: "SMS 발송 중 오류가 발생했습니다." };
  }
}

// Firebase Admin SDK 초기화
let firebaseInitialized = false;

function initializeFirebase() {
  if (firebaseInitialized) return true;
  
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccountJson) {
    console.log('[FCM] FIREBASE_SERVICE_ACCOUNT_JSON 환경변수가 설정되지 않았습니다.');
    return false;
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountJson);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    firebaseInitialized = true;
    console.log('[FCM] Firebase Admin SDK 초기화 완료');
    return true;
  } catch (error) {
    console.error('[FCM] Firebase 초기화 오류:', error);
    return false;
  }
}

// FCM 푸시 발송 함수
// FCM_MODE 환경변수: 'real' = 실제 FCM 발송, 그 외 = 모의 구현
async function sendFCMPush(
  fcmToken: string,
  title: string,
  body: string,
  data?: Record<string, string>
): Promise<{ success: boolean; message: string }> {
  const fcmMode = process.env.FCM_MODE || 'mock';

  // 모의 구현 모드
  if (fcmMode !== 'real') {
    console.log(`[FCM Mock] 토큰: ${fcmToken.substring(0, 20)}..., 제목: ${title}, 내용: ${body}`);
    return { success: true, message: "FCM 발송 완료 (테스트 모드)" };
  }

  // Firebase 초기화 확인
  if (!initializeFirebase()) {
    console.log(`[FCM] 초기화 실패 - 모의 모드로 전환`);
    console.log(`[FCM Mock] 토큰: ${fcmToken.substring(0, 20)}..., 제목: ${title}, 내용: ${body}`);
    return { success: true, message: "FCM 발송 완료 (테스트 모드)" };
  }

  try {
    const message: admin.messaging.Message = {
      token: fcmToken,
      notification: {
        title,
        body,
      },
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: 'default',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    if (data) {
      message.data = data;
    }

    const response = await admin.messaging().send(message);
    console.log('[FCM] 발송 성공:', response);
    return { success: true, message: "FCM 발송 완료" };
  } catch (error: any) {
    console.error('[FCM Error]', error);
    
    // 토큰 만료 또는 유효하지 않은 토큰 처리
    if (error.code === 'messaging/registration-token-not-registered' ||
        error.code === 'messaging/invalid-registration-token') {
      return { success: false, message: "유효하지 않은 FCM 토큰입니다." };
    }
    
    return { success: false, message: "FCM 발송 중 오류가 발생했습니다." };
  }
}

// 사용자 ID로 FCM 토큰 조회 후 푸시 발송
async function sendFCMToUser(
  userid: string,
  title: string,
  body: string,
  data?: Record<string, string>
): Promise<{ success: boolean; message: string; sentCount: number }> {
  try {
    // g5_devinfo에서 해당 사용자의 FCM 토큰 조회
    const [devices] = await db.execute(
      sql`SELECT fcm_token FROM g5_devinfo WHERE userid = ${userid} AND login = 'Y' AND fcm_token != ''`
    );
    
    // @ts-ignore
    if (!devices || devices.length === 0) {
      return { success: false, message: "등록된 기기가 없습니다.", sentCount: 0 };
    }

    let sentCount = 0;
    let lastError = "";

    // @ts-ignore
    for (const device of devices) {
      const result = await sendFCMPush(device.fcm_token, title, body, data);
      if (result.success) {
        sentCount++;
      } else {
        lastError = result.message;
      }
    }

    if (sentCount > 0) {
      return { success: true, message: `${sentCount}개 기기에 FCM 발송 완료`, sentCount };
    } else {
      return { success: false, message: lastError || "FCM 발송 실패", sentCount: 0 };
    }
  } catch (error) {
    console.error('[FCM] 사용자 푸시 발송 오류:', error);
    return { success: false, message: "FCM 발송 중 오류가 발생했습니다.", sentCount: 0 };
  }
}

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
      CREATE TABLE IF NOT EXISTS \`g5_work\` (
        \`idx\` int(11) NOT NULL AUTO_INCREMENT COMMENT '자동생성 idx',
        \`job\` int(11) NOT NULL DEFAULT '0' COMMENT '구인 idx',
        \`userid\` varchar(50) NOT NULL DEFAULT '' COMMENT '신청자 아이디',
        \`status\` varchar(1) NOT NULL DEFAULT '' COMMENT '상태 S(신청),R(수락),O(거절)',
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
        { mb_id: 'admin01', mb_password: hashPassword('password123'), mb_name: '김관리OK', mb_nick: '슈퍼관리자', mb_type: 'A', mb_level: '10.00' },
        { mb_id: 'admin02', mb_password: hashPassword('password123'), mb_name: '이운영', mb_nick: '시스템운영', mb_type: 'A', mb_level: '9.00' },
        
        // User (U)
        { mb_id: 'user01', mb_password: hashPassword('password123'), mb_name: '홍길동', mb_nick: '길동이', mb_type: 'U', mb_level: '1.00' },
        { mb_id: 'user02', mb_password: hashPassword('password123'), mb_name: '김철수', mb_nick: '철수', mb_type: 'U', mb_level: '2.00' },
        
        // Operator (J)
        { mb_id: 'oper01', mb_password: hashPassword('password123'), mb_name: '박운영', mb_nick: '매니저1', mb_type: 'J', mb_level: '5.00' },
        { mb_id: 'oper02', mb_password: hashPassword('password123'), mb_name: '최지원', mb_nick: '매니저2', mb_type: 'J', mb_level: '5.00' },
        
        // Partner (H)
        { mb_id: 'partner01', mb_password: hashPassword('password123'), mb_name: '강협력', mb_nick: '파트너사1', mb_type: 'H', mb_level: '3.00' },
        { mb_id: 'partner02', mb_password: hashPassword('password123'), mb_name: '조상생', mb_nick: '파트너사2', mb_type: 'H', mb_level: '3.00' },
        
        // Withdrawn (E)
        { mb_id: 'leave01', mb_password: hashPassword('password123'), mb_name: '나탈퇴', mb_nick: '떠난사람', mb_type: 'E', mb_level: '0.00' },
        { mb_id: 'leave02', mb_password: hashPassword('password123'), mb_name: '장삭제', mb_nick: '삭제됨', mb_type: 'E', mb_level: '0.00' },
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

      // Migrate plaintext passwords to SHA256
      try {
        console.log("Migrating plaintext passwords to SHA256...");
        const members = await db.select().from(g5Member);
        for (const member of members) {
          // If password is not SHA256 format (64 chars hex), hash it
          if (member.mb_password && member.mb_password.length < 64) {
            const hashedPwd = hashPassword(member.mb_password);
            await db.update(g5Member).set({ mb_password: hashedPwd }).where(eq(g5Member.idx, member.idx));
          }
        }
        console.log("Password migration completed.");
      } catch (error) {
        console.error("Error migrating passwords:", error);
      }
    }

    // Check and seed job data if table is empty
    try {
      const [jobCountResult] = await db.execute(sql`SELECT count(*) as count FROM g5_job`);
      // @ts-ignore
      const jobCount = jobCountResult[0].count;
      
      if (jobCount == 0) {
        console.log("Seeding g5_job table...");
        const now = new Date();
        
        const sampleJobs = [
          { unid: 'N000001', userid: 'testuser1', username: '테스트사용자1', comid: 'N000001', comname: '모누본사', custid: 'CUST001', custname: '고객사1', siteid: 'SITE001', sitename: '사이트1', transid: 'TRANS01', transname: '거래처1', title: '편의점 야간 알바', workcount: '5', setcount: 3, wfdate: '202512091800', wtdate: '202512092200', workdate: '20251209', workclose: 'N', addr1: '서울시 강남구 테헤란로', addr2: '123-45', latitude: '37.4979', longitude: '127.0276', paymoney: '12000', paymethod: 'H', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'N', con_blo: 'Y', con_sex: 'A', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-1234-5678', memo: '야간 근무 가능자 우대', status: 'A', regdate: now, distance: '0.5km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081000', sigungu: '11110', mgrade: '', sgrade: '' },
          { unid: 'N000002', userid: 'testuser2', username: '테스트사용자2', comid: 'N000001', comname: '모누본사', custid: 'CUST002', custname: '고객사2', siteid: 'SITE002', sitename: '사이트2', transid: 'TRANS02', transname: '거래처2', title: '카페 바리스타', workcount: '3', setcount: 2, wfdate: '202512101000', wtdate: '202512101800', workdate: '20251210', workclose: 'N', addr1: '서울시 마포구 홍대입구역', addr2: '1번 출구', latitude: '37.5520', longitude: '126.9230', paymoney: '15000', paymethod: 'H', con_age: 'Y', con_fromage: '20', con_toage: '30', con_par: 'Y', con_blo: 'Y', con_sex: 'F', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-2345-6789', memo: '커피 만드는 경험 있으신 분', status: 'A', regdate: now, distance: '1.2km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081100', sigungu: '11210', mgrade: '', sgrade: '' },
          { unid: 'N000003', userid: 'testuser3', username: '테스트사용자3', comid: '1234567890125', comname: '테스트회사3', custid: 'CUST003', custname: '고객사3', siteid: 'SITE003', sitename: '사이트3', transid: 'TRANS03', transname: '거래처3', title: '건설현장 일용직', workcount: '10', setcount: 8, wfdate: '202512111000', wtdate: '202512115000', workdate: '20251211', workclose: 'N', addr1: '경기도 고양시 덕양구', addr2: 'A동 건설현장', latitude: '37.6769', longitude: '126.8337', paymoney: '100000', paymethod: 'W', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'Y', con_blo: 'Y', con_sex: 'M', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-3456-7890', memo: '체력 좋은 분 환영', status: 'A', regdate: now, distance: '2.5km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081200', sigungu: '41111', mgrade: '', sgrade: '' },
          { unid: 'N000004', userid: 'testuser4', username: '테스트사용자4', comid: '1234567890126', comname: '테스트회사4', custid: 'CUST004', custname: '고객사4', siteid: 'SITE004', sitename: '사이트4', transid: 'TRANS04', transname: '거래처4', title: '배달 라이더', workcount: '7', setcount: 5, wfdate: '202512121600', wtdate: '202512122200', workdate: '20251212', workclose: 'N', addr1: '서울시 서초구 강남역', addr2: '9번 출구', latitude: '37.4979', longitude: '127.0276', paymoney: '50000', paymethod: 'W', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'N', con_blo: 'Y', con_sex: 'M', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-4567-8901', memo: '이륜차 운전 가능자', status: 'A', regdate: now, distance: '0.8km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081300', sigungu: '11140', mgrade: '', sgrade: '' },
          { unid: 'N000005', userid: 'testuser5', username: '테스트사용자5', comid: '1234567890127', comname: '테스트회사5', custid: 'CUST005', custname: '고객사5', siteid: 'SITE005', sitename: '사이트5', transid: 'TRANS05', transname: '거래처5', title: '마트 계산원', workcount: '4', setcount: 3, wfdate: '202512131000', wtdate: '202512132000', workdate: '20251213', workclose: 'N', addr1: '서울시 동대문구 청계천로', addr2: '데파트', latitude: '37.5704', longitude: '127.0103', paymoney: '12000', paymethod: 'H', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'N', con_blo: 'Y', con_sex: 'A', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-5678-9012', memo: '고객 응대 경험 있는 분', status: 'A', regdate: now, distance: '1.5km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081400', sigungu: '11200', mgrade: '', sgrade: '' },
          { unid: 'N000001', userid: 'testuser6', username: '테스트사용자6', comid: 'N000001', comname: '모누본사', custid: 'CUST006', custname: '고객사6', siteid: 'SITE006', sitename: '사이트6', transid: 'TRANS06', transname: '거래처6', title: '공장 생산직', workcount: '15', setcount: 10, wfdate: '202512141900', wtdate: '202512152300', workdate: '20251214', workclose: 'N', addr1: '인천시 연수구 송도', addr2: 'B구역', latitude: '37.3937', longitude: '126.6231', paymoney: '80000', paymethod: 'W', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'N', con_blo: 'Y', con_sex: 'M', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-6789-0123', memo: '성실한 분, 교대 가능자', status: 'A', regdate: now, distance: '3.2km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081500', sigungu: '28070', mgrade: '', sgrade: '' },
          { unid: 'N000002', userid: 'testuser7', username: '테스트사용자7', comid: '1234567890129', comname: '테스트회사7', custid: 'CUST007', custname: '고객사7', siteid: 'SITE007', sitename: '사이트7', transid: 'TRANS07', transname: '거래처7', title: '패스트푸드 주방', workcount: '6', setcount: 4, wfdate: '202512151100', wtdate: '202512151900', workdate: '20251215', workclose: 'N', addr1: '서울시 강서구 공항로', addr2: '푸드코트', latitude: '37.5608', longitude: '126.8095', paymoney: '13000', paymethod: 'H', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'N', con_blo: 'Y', con_sex: 'M', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-7890-1234', memo: '빠른 손가락질 필요', status: 'A', regdate: now, distance: '2.0km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081600', sigungu: '11160', mgrade: '', sgrade: '' },
          { unid: 'N000003', userid: 'testuser8', username: '테스트사용자8', comid: '1234567890130', comname: '테스트회사8', custid: 'CUST008', custname: '고객사8', siteid: 'SITE008', sitename: '사이트8', transid: 'TRANS08', transname: '거래처8', title: '이사짐 나르기', workcount: '8', setcount: 6, wfdate: '202512161000', wtdate: '202512161600', workdate: '20251216', workclose: 'N', addr1: '서울시 용산구 한남로', addr2: '주택단지', latitude: '37.5328', longitude: '127.0135', paymoney: '70000', paymethod: 'W', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'N', con_blo: 'Y', con_sex: 'M', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-8901-2345', memo: '체력 좋은 분 우대', status: 'A', regdate: now, distance: '1.8km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081700', sigungu: '11170', mgrade: '', sgrade: '' },
          { unid: 'N000004', userid: 'testuser9', username: '테스트사용자9', comid: '1234567890131', comname: '테스트회사9', custid: 'CUST009', custname: '고객사9', siteid: 'SITE009', sitename: '사이트9', transid: 'TRANS09', transname: '거래처9', title: '주방 보조', workcount: '2', setcount: 1, wfdate: '202512171100', wtdate: '202512172300', workdate: '20251217', workclose: 'N', addr1: '서울시 중구 명동길', addr2: '식당', latitude: '37.5642', longitude: '126.9812', paymoney: '12000', paymethod: 'H', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'Y', con_blo: 'Y', con_sex: 'A', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-9012-3456', memo: '음식 준비 경험 있는 분', status: 'A', regdate: now, distance: '0.6km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081800', sigungu: '11110', mgrade: '', sgrade: '' },
          { unid: 'N000005', userid: 'testuser10', username: '테스트사용자10', comid: '1234567890132', comname: '테스트회사10', custid: 'CUST010', custname: '고객사10', siteid: 'SITE010', sitename: '사이트10', transid: 'TRANS10', transname: '거래처10', title: '매장 정리정돈', workcount: '3', setcount: 2, wfdate: '202512181600', wtdate: '202512182000', workdate: '20251218', workclose: 'N', addr1: '서울시 금천구 독산로', addr2: '상점가', latitude: '37.4522', longitude: '126.8931', paymoney: '11000', paymethod: 'H', con_age: 'N', con_fromage: '', con_toage: '', con_par: 'N', con_blo: 'Y', con_sex: 'A', con_con: 'A', con_bee: 'N', con_tax: 'Y', contact: '010-0123-4567', memo: '꼼꼼한 분 우대', status: 'A', regdate: now, distance: '2.1km', mlevel: '5', slevel: '0', limit_type: '', postingdt: '202512081900', sigungu: '11110', mgrade: '', sgrade: '' },
        ];

        for (const job of sampleJobs) {
          await storage.createJob(job);
        }
        console.log("g5_job table seeded with 10 test jobs.");
      }
    } catch (error) {
      console.error("Error seeding g5_job:", error);
    }

    // Check and seed work(applicant) data if table is empty
    try {
      const [workCountResult] = await db.execute(sql`SELECT count(*) as count FROM g5_work`);
      // @ts-ignore
      const workCount = workCountResult[0].count;
      
      if (workCount == 0) {
        console.log("Seeding g5_work table with test applicants...");
        const now = new Date();
        
        const sampleWork = [
          { job: 3, unid: 'N000002', userid: 'user02', username: '테스트지원자1', point: '', cdate: '', status: 'S', regdate: now, work_depart: '', eval: '0', memo: '', paymoney: '', ps: '', pc: '' },
          { job: 3, unid: 'N000003', userid: 'user03', username: '테스트지원자2', point: '', cdate: '', status: 'S', regdate: now, work_depart: '', eval: '0', memo: '', paymoney: '', ps: '', pc: '' },
          { job: 4, unid: 'N000005', userid: 'user01', username: '홍길동11', point: '', cdate: '', status: 'S', regdate: now, work_depart: '', eval: '0', memo: '', paymoney: '', ps: '', pc: '' },
          { job: 5, unid: 'N000002', userid: 'user02', username: '테스트지원자1', point: '', cdate: '', status: 'S', regdate: now, work_depart: '', eval: '0', memo: '', paymoney: '', ps: '', pc: '' },
        ];

        for (const work of sampleWork) {
          await db.execute(sql`
            INSERT INTO \`g5_work\` (\`job\`, \`unid\`, \`userid\`, \`username\`, \`point\`, \`cdate\`, \`status\`, \`regdate\`, \`work_depart\`, \`eval\`, \`memo\`, \`paymoney\`, \`ps\`, \`pc\`)
            VALUES (${work.job}, ${work.unid}, ${work.userid}, ${work.username}, ${work.point}, ${work.cdate}, ${work.status}, ${work.regdate}, ${work.work_depart}, ${work.eval}, ${work.memo}, ${work.paymoney}, ${work.ps}, ${work.pc})
          `);
        }
        console.log("g5_work table seeded with test applicants.");
      }
    } catch (error) {
      console.error("Error seeding g5_work:", error);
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

      // SHA256 password check
      const hashedPassword = hashPassword(mb_password);
      if (member.mb_password !== hashedPassword) {
        return res.status(401).json({ message: "비밀번호가 일치하지 않습니다." });
      }

      // Return the member data (excluding sensitive info if needed, but for now sending all)
      res.json(member);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "로그인 처리 중 오류가 발생했습니다." });
    }
  });

  // Auto-login API (for app with stored credentials)
  app.post("/api/auto-login", async (req, res) => {
    try {
      const { mb_id, mb_password } = req.body;
      
      if (!mb_id || !mb_password) {
        return res.status(400).json({ message: "아이디와 비밀번호가 필요합니다." });
      }

      const member = await storage.getMember(mb_id);

      if (!member) {
        return res.status(401).json({ message: "존재하지 않는 아이디입니다." });
      }

      // SHA256 password check
      const hashedPassword = hashPassword(mb_password);
      if (member.mb_password !== hashedPassword) {
        return res.status(401).json({ message: "비밀번호가 일치하지 않습니다." });
      }

      // Return the member data
      res.json(member);
    } catch (error) {
      console.error("Auto-login error:", error);
      res.status(500).json({ message: "자동 로그인 처리 중 오류가 발생했습니다." });
    }
  });

  // Get member by ID (for auto-login)
  app.get("/api/member/:mb_id", async (req, res) => {
    try {
      const mb_id = req.params.mb_id;
      const device_id = req.query.device_id as string;
      
      const member = await storage.getMember(mb_id);
      
      if (!member) {
        return res.status(404).json({ message: "존재하지 않는 아이디입니다." });
      }

      // Update device info if device_id provided
      if (device_id && member.mb_id) {
        try {
          const now = new Date();
          const [result] = await db.execute(
            sql`UPDATE g5_devinfo SET \`login\` = 'Y', \`updatedt\` = ${now} WHERE \`device_id\` = ${device_id}`
          );
          console.log(`Device info updated for device_id: ${device_id}`);
        } catch (error) {
          console.error("Error updating device info:", error);
          // Continue with login even if device update fails
        }
      }

      res.json(member);
    } catch (error) {
      console.error("Get member error:", error);
      res.status(500).json({ message: "회원 정보를 조회하는 중 오류가 발생했습니다." });
    }
  });

  // Member management APIs
  app.get("/api/members", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const members = await storage.getMembers(limit, offset);
      const total = await storage.getMembersCount();

      res.json({ members, total, limit, offset });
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

  // Infinite scroll list page size (group=99, seq=2)
  app.get("/api/config/list-page-size", async (req, res) => {
    try {
      const code = await storage.getCodeByGroupSeq(99, 2);
      if (code) {
        const pageSize = parseInt(code.codeval) || 5;
        res.json({ pageSize });
      } else {
        res.json({ pageSize: 5 });
      }
    } catch (error) {
      console.error("Get list page size error:", error);
      res.json({ pageSize: 5 });
    }
  });

  // Job APIs
  app.get("/api/jobs", async (req, res) => {
    try {
      const comidFilter = req.query.comid as string;
      const comidExclude = req.query.comidNot as string;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      let jobs;
      let total = 0;

      if (comidFilter) {
        jobs = await storage.getJobsByComid(comidFilter);
        total = jobs.length;
        jobs = jobs.slice(offset, offset + limit);
      } else if (comidExclude) {
        jobs = await storage.getJobsByComidNot(comidExclude);
        total = jobs.length;
        jobs = jobs.slice(offset, offset + limit);
      } else {
        jobs = await storage.getJobs(limit, offset);
        total = await storage.getJobsCount();
      }
      res.json({ jobs, total, limit, offset });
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

  // 구인정보 (오늘 이후 승인된 일자리)
  app.get("/api/jobs/staff/list", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;
      const result = await storage.getJobsStaff(limit, offset);
      res.json({ jobs: result.jobs, total: result.total, limit, offset });
    } catch (error) {
      console.error("Get staff jobs error:", error);
      res.status(500).json({ message: "구인 정보를 불러오는 중 오류가 발생했습니다." });
    }
  });

  // 구직정보 (승인된 모든 일자리)
  app.get("/api/jobs/seek/list", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;
      const userId = req.query.userId as string | undefined;
      const result = await storage.getJobsSeek(limit, offset, userId);
      res.json({ jobs: result.jobs, total: result.total, limit, offset });
    } catch (error) {
      console.error("Get seek jobs error:", error);
      res.status(500).json({ message: "구직 정보를 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/jobs/my/list", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;
      
      if (!userId) {
        return res.json({ jobs: [], total: 0, limit, offset });
      }
      
      const result = await storage.getJobsMy(userId, limit, offset);
      res.json({ jobs: result.jobs, total: result.total, limit, offset });
    } catch (error) {
      console.error("Get my jobs error:", error);
      res.status(500).json({ message: "나의 일을 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/jobs/:idx/applicants", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      const applicants = await storage.getJobApplicants(idx);
      res.json(applicants);
    } catch (error) {
      console.error("Get job applicants error:", error);
      res.status(500).json({ message: "지원자 정보를 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.put("/api/work/:idx/cancel", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      await db.execute(sql`UPDATE g5_work SET status = 'C' WHERE idx = ${idx}`);
      res.json({ success: true, message: "지원이 취소되었습니다." });
    } catch (error) {
      console.error("Cancel applicant error:", error);
      res.status(500).json({ message: "지원 취소 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/jobs/:idx", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      const job = await storage.getJobByIdx(idx);
      if (!job) {
        return res.status(404).json({ message: "구인 정보를 찾을 수 없습니다." });
      }
      res.json(job);
    } catch (error) {
      console.error("Get job by idx error:", error);
      res.status(500).json({ message: "구인 정보를 불러오는 중 오류가 발생했습니다." });
    }
  });

  app.post("/api/jobs", async (req, res) => {
    try {
      const job = await storage.createJob(req.body);
      res.status(201).json(job);
    } catch (error) {
      console.error("Create job error:", error);
      res.status(500).json({ message: "구인 정보를 생성하는 중 오류가 발생했습니다." });
    }
  });

  app.patch("/api/jobs/:idx", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      const updated = await storage.updateJob(idx, req.body);
      if (!updated) {
        return res.status(404).json({ message: "구인 정보를 찾을 수 없습니다." });
      }
      res.json(updated);
    } catch (error) {
      console.error("Update job error:", error);
      res.status(500).json({ message: "구인 정보를 수정하는 중 오류가 발생했습니다." });
    }
  });

  app.delete("/api/jobs/:idx", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      const deleted = await storage.deleteJob(idx);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Delete job error:", error);
      res.status(500).json({ message: "구인 정보를 삭제하는 중 오류가 발생했습니다." });
    }
  });

  // Work APIs
  app.patch("/api/work/:jobIdx/status", async (req, res) => {
    try {
      const jobIdx = parseInt(req.params.jobIdx);
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "상태를 지정해주세요." });
      }

      const updated = await storage.updateWorkStatus(jobIdx, status);
      if (updated) {
        res.json({ success: true });
      } else {
        res.status(404).json({ message: "업데이트할 수 없습니다." });
      }
    } catch (error) {
      console.error("Update work status error:", error);
      res.status(500).json({ message: "상태 업데이트 중 오류가 발생했습니다." });
    }
  });

  // Registration API
  app.post("/api/register", async (req, res) => {
    try {
      const { mb_id, mb_password, mb_name, mb_hp, mb_personid, mb_sex } = req.body;

      if (!mb_id || !mb_password || !mb_name || !mb_hp || !mb_personid) {
        return res.status(400).json({ message: "필수 정보를 모두 입력해주세요." });
      }

      // Check if ID already exists
      const existingMember = await storage.getMember(mb_id);
      if (existingMember) {
        return res.status(409).json({ message: "이미 사용 중인 아이디입니다." });
      }

      const member = await storage.createMember({
        ...req.body,
        mb_password: hashPassword(mb_password),
        mb_nick: mb_name,
        mb_type: 'U',
        mb_datetime: new Date(),
        mb_appr: 'N',
        mb_level: '5.00',
        mb_country: 'L',
        mb_zip: '',
        mb_addr1: '',
        mb_addr2: '',
        mb_sigungu: '',
        mb_leave: '',
        mb_comid: '',
        mb_bank: '',
        mb_bankno: '',
        mb_bankuser: '',
        mb_adv: '',
        mb_adv_etc: '',
        mb_wrkcnt: 0,
      });

      res.status(201).json({ message: "회원가입이 완료되었습니다.", member });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "회원가입 처리 중 오류가 발생했습니다." });
    }
  });

  // Find ID API
  app.post("/api/find-id", async (req, res) => {
    try {
      const { mb_name, mb_hp } = req.body;

      if (!mb_name || !mb_hp) {
        return res.status(400).json({ message: "이름과 휴대폰 번호를 입력해주세요." });
      }

      const members = await storage.getAllMembers();
      const member = members.find(m => m.mb_name === mb_name && m.mb_hp === mb_hp);

      if (!member) {
        return res.status(404).json({ message: "일치하는 회원 정보가 없습니다." });
      }

      res.json({ mb_id: member.mb_id });
    } catch (error) {
      console.error("Find ID error:", error);
      res.status(500).json({ message: "아이디 찾기 중 오류가 발생했습니다." });
    }
  });

  // In-memory auth code storage (mock SMS)
  const authCodes: Record<string, { code: string; timestamp: number }> = {};

  // Send Auth Code API (mock SMS)
  app.post("/api/send-auth-code", async (req, res) => {
    try {
      const { mb_id, mb_hp } = req.body;

      if (!mb_id || !mb_hp) {
        return res.status(400).json({ message: "아이디와 휴대폰 번호를 입력해주세요." });
      }

      const member = await storage.getMember(mb_id);
      if (!member) {
        return res.status(404).json({ message: "존재하지 않는 아이디입니다." });
      }

      if (member.mb_hp !== mb_hp) {
        return res.status(401).json({ message: "휴대폰 번호가 일치하지 않습니다." });
      }

      // Generate random 4-digit code
      const code = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
      authCodes[mb_id] = { code, timestamp: Date.now() };

      // Aligo SMS 발송
      const smsResult = await sendAligoSMS(mb_hp, `[모누] 인증번호: ${code}`);
      console.log(`[SMS] 인증코드: ${code} 전송 대상: ${mb_hp}, 결과: ${smsResult.message}`);

      if (!smsResult.success) {
        delete authCodes[mb_id];
        return res.status(502).json({ message: smsResult.message });
      }

      res.json({ 
        message: "인증코드가 발송되었습니다.",
        mb_name: member.mb_name,
      });
    } catch (error) {
      console.error("Send auth code error:", error);
      res.status(500).json({ message: "인증코드 전송 중 오류가 발생했습니다." });
    }
  });

  // Verify Auth Code API
  app.post("/api/verify-auth-code", async (req, res) => {
    try {
      const { mb_id, auth_code } = req.body;

      if (!mb_id || !auth_code) {
        return res.status(400).json({ message: "아이디와 인증번호를 입력해주세요." });
      }

      const storedAuth = authCodes[mb_id];
      if (!storedAuth) {
        return res.status(400).json({ message: "인증요청을 먼저 해주세요." });
      }

      // Check if code expired (5 minutes)
      if (Date.now() - storedAuth.timestamp > 5 * 60 * 1000) {
        delete authCodes[mb_id];
        return res.status(400).json({ message: "인증번호가 만료되었습니다." });
      }

      if (storedAuth.code !== auth_code) {
        return res.status(401).json({ message: "인증번호가 일치하지 않습니다." });
      }

      // 인증 완료, 코드 삭제
      delete authCodes[mb_id];

      res.json({ message: "인증이 완료되었습니다." });
    } catch (error) {
      console.error("Verify auth code error:", error);
      res.status(500).json({ message: "인증 중 오류가 발생했습니다." });
    }
  });

  // Registration: Send Auth Code API
  app.post("/api/register/send-auth-code", async (req, res) => {
    try {
      const { mb_id, mb_hp, mb_personid } = req.body;

      if (!mb_id || !mb_hp || !mb_personid) {
        return res.status(400).json({ message: "아이디, 휴대폰 번호, 주민번호를 입력해주세요." });
      }

      // Check if ID already exists
      const existingById = await storage.getMember(mb_id);
      if (existingById) {
        return res.status(409).json({ message: "이미 사용 중인 아이디입니다." });
      }

      // Check if phone number already exists
      const allMembers = await storage.getAllMembers();
      const existingByHp = allMembers.find(m => m.mb_hp === mb_hp);
      if (existingByHp) {
        return res.status(409).json({ message: "이미 등록된 휴대폰 번호입니다." });
      }

      // Check if person ID already exists
      const existingByPersonId = allMembers.find(m => m.mb_personid === mb_personid);
      if (existingByPersonId) {
        return res.status(409).json({ message: "이미 등록된 주민번호입니다." });
      }

      // Generate random 4-digit code
      const code = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
      authCodes[mb_hp] = { code, timestamp: Date.now() };

      // Aligo SMS 발송
      const smsResult = await sendAligoSMS(mb_hp, `[모누] 인증번호: ${code}`);
      console.log(`[SMS - Register] 인증코드: ${code} 전송 대상: ${mb_hp}, 결과: ${smsResult.message}`);

      if (!smsResult.success) {
        delete authCodes[mb_hp];
        return res.status(502).json({ message: smsResult.message });
      }

      res.json({ 
        message: "인증코드가 발송되었습니다.",
      });
    } catch (error) {
      console.error("Send auth code error:", error);
      res.status(500).json({ message: "인증코드 전송 중 오류가 발생했습니다." });
    }
  });

  // Registration: Verify Auth Code API
  app.post("/api/register/verify-auth-code", async (req, res) => {
    try {
      const { mb_hp, auth_code } = req.body;

      if (!mb_hp || !auth_code) {
        return res.status(400).json({ message: "휴대폰 번호와 인증번호를 입력해주세요." });
      }

      const storedAuth = authCodes[mb_hp];
      if (!storedAuth) {
        return res.status(400).json({ message: "인증요청을 먼저 해주세요." });
      }

      // Check if code expired (5 minutes)
      if (Date.now() - storedAuth.timestamp > 5 * 60 * 1000) {
        delete authCodes[mb_hp];
        return res.status(400).json({ message: "인증번호가 만료되었습니다." });
      }

      if (storedAuth.code !== auth_code) {
        return res.status(401).json({ message: "인증번호가 일치하지 않습니다." });
      }

      // 인증 완료
      delete authCodes[mb_hp];

      res.json({ message: "인증이 완료되었습니다." });
    } catch (error) {
      console.error("Verify auth code error:", error);
      res.status(500).json({ message: "인증 중 오류가 발생했습니다." });
    }
  });

  // Reset Password API (인증 후에만 사용)
  app.post("/api/reset-password", async (req, res) => {
    try {
      const { mb_id, new_password } = req.body;

      if (!mb_id || !new_password) {
        return res.status(400).json({ message: "아이디와 새 비밀번호를 입력해주세요." });
      }

      const member = await storage.getMember(mb_id);
      if (!member) {
        return res.status(404).json({ message: "존재하지 않는 아이디입니다." });
      }

      const updated = await storage.updateMember(member.idx, { mb_password: hashPassword(new_password) });

      if (!updated) {
        return res.status(500).json({ message: "비밀번호 변경에 실패했습니다." });
      }

      res.json({ message: "비밀번호가 변경되었습니다." });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "비밀번호 변경 중 오류가 발생했습니다." });
    }
  });

  // FCM 푸시 테스트 발송 API
  app.post("/api/fcm/test", async (req, res) => {
    try {
      const { userid, title, body, fcm_token } = req.body;

      if (!title || !body) {
        return res.status(400).json({ message: "제목과 내용을 입력해주세요." });
      }

      let result;

      if (fcm_token) {
        result = await sendFCMPush(fcm_token, title, body);
        res.json({ 
          success: result.success, 
          message: result.message,
          mode: process.env.FCM_MODE || 'mock'
        });
      } else if (userid) {
        result = await sendFCMToUser(userid, title, body);
        res.json({ 
          success: result.success, 
          message: result.message,
          sentCount: result.sentCount,
          mode: process.env.FCM_MODE || 'mock'
        });
      } else {
        return res.status(400).json({ message: "userid 또는 fcm_token을 입력해주세요." });
      }
    } catch (error) {
      console.error("FCM test error:", error);
      res.status(500).json({ message: "FCM 테스트 발송 중 오류가 발생했습니다." });
    }
  });

  // FCM 푸시 발송 API (실제 사용)
  app.post("/api/fcm/send", async (req, res) => {
    try {
      const { userid, title, body, data } = req.body;

      if (!userid || !title || !body) {
        return res.status(400).json({ message: "userid, 제목, 내용을 입력해주세요." });
      }

      const result = await sendFCMToUser(userid, title, body, data);
      res.json({ 
        success: result.success, 
        message: result.message,
        sentCount: result.sentCount
      });
    } catch (error) {
      console.error("FCM send error:", error);
      res.status(500).json({ message: "FCM 발송 중 오류가 발생했습니다." });
    }
  });

  // 등록된 문서 조회
  app.get("/api/members/:idx/documents", async (req, res) => {
    try {
      const { idx } = req.params;
      const licenses = await storage.getLicensesByMember(parseInt(idx));
      res.json(licenses);
    } catch (error) {
      console.error("Get documents error:", error);
      res.status(500).json({ error: "문서 조회 중 오류가 발생했습니다." });
    }
  });

  // 이미지 업로드 및 OCR 처리
  app.post("/api/members/upload-document", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "이미지 파일이 제공되지 않았습니다." });
      }

      const { documentType, memberIdx } = req.body;
      const imagePath = req.file.path;
      const mimeType = req.file.mimetype;

      // OCR 처리
      const ocrResult = await performOCR(imagePath, mimeType);
      const parsedData = ocrResult.data;

      // 경고가 있으면 저장하지 않고 반환
      if (ocrResult.warnings && ocrResult.warnings.length > 0) {
        return res.json({
          success: false,
          data: parsedData,
          confidence: ocrResult.confidence,
          warnings: ocrResult.warnings,
          error: "문서 정보를 완전히 인식하지 못했습니다. 다시 시도해주세요.",
        });
      }

      // DB에 저장
      const license = await storage.createLicense({
        member_idx: parseInt(memberIdx) || 0,
        documentType: parsedData.documentType || '',
        licenseType: parsedData.licenseType || '',
        number: parsedData.number || '',
        name: parsedData.name || '',
        personalId: parsedData.personalId || '',
        address: parsedData.address || '',
        issueDate: parsedData.issueDate || '',
        authority: parsedData.authority || '',
        expiryDate: parsedData.expiryDate || '',
        visaStatus: parsedData.visaStatus || '',
        nationality: parsedData.nationality || '',
        gender: parsedData.gender || '',
        birthDate: parsedData.birthDate || '',
        representative: parsedData.representative || '',
        businessType: parsedData.businessType || '',
        businessCategory: parsedData.businessCategory || '',
        openDate: parsedData.openDate || '',
        trainingDate: parsedData.trainingDate || '',
        trainingHours: parsedData.trainingHours || '',
        imageUrl: req.file.filename || '',
        confidence: parseFloat(ocrResult.confidence?.toString() || '0') as any
      });

      return res.json({
        success: true,
        data: license,
        confidence: ocrResult.confidence,
      });
    } catch (error) {
      console.error("OCR processing error:", error);

      // 실패 시 파일 삭제
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => {});
      }

      return res.status(500).json({
        error: "이미지 처리 중 오류가 발생했습니다.",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  // 알림 목록 조회
  app.get("/api/notifications/:memberIdx", async (req, res) => {
    try {
      const memberIdx = parseInt(req.params.memberIdx);
      if (isNaN(memberIdx)) {
        return res.status(400).json({ error: "잘못된 회원 ID입니다." });
      }
      const notifications = await storage.getNotificationsByMember(memberIdx);
      return res.json(notifications);
    } catch (error) {
      console.error("알림 조회 에러:", error);
      return res.status(500).json({ error: "알림 조회 중 오류가 발생했습니다." });
    }
  });

  // 알림 읽음 처리
  app.patch("/api/notifications/:idx/read", async (req, res) => {
    try {
      const idx = parseInt(req.params.idx);
      if (isNaN(idx)) {
        return res.status(400).json({ error: "잘못된 알림 ID입니다." });
      }
      const notification = await storage.markNotificationAsRead(idx);
      if (!notification) {
        return res.status(404).json({ error: "알림을 찾을 수 없습니다." });
      }
      return res.json(notification);
    } catch (error) {
      console.error("알림 읽음 처리 에러:", error);
      return res.status(500).json({ error: "알림 읽음 처리 중 오류가 발생했습니다." });
    }
  });

  // 읽지 않은 알림 개수 조회
  app.get("/api/notifications/:memberIdx/unread-count", async (req, res) => {
    try {
      const memberIdx = parseInt(req.params.memberIdx);
      if (isNaN(memberIdx)) {
        return res.status(400).json({ error: "잘못된 회원 ID입니다." });
      }
      const count = await storage.getUnreadNotificationCount(memberIdx);
      return res.json({ count });
    } catch (error) {
      console.error("읽지 않은 알림 개수 조회 에러:", error);
      return res.status(500).json({ error: "읽지 않은 알림 개수 조회 중 오류가 발생했습니다." });
    }
  });

  // 지원자에게 알림 전송
  app.post("/api/work/send-notification", async (req, res) => {
    try {
      const { applicant_idxs, message, job_idx } = req.body;

      if (!Array.isArray(applicant_idxs) || applicant_idxs.length === 0) {
        return res.status(400).json({ message: "선택된 지원자가 없습니다." });
      }

      if (!message || !message.trim()) {
        return res.status(400).json({ message: "메시지를 입력해주세요." });
      }

      // Get applicants' info to get member_idx
      const workRecords = await db.select({
        idx: g5Work.idx,
        member_idx: g5Work.idx
      }).from(g5Work).where(
        sql`${g5Work.idx} IN (${sql.raw(applicant_idxs.join(','))})`
      );

      if (workRecords.length === 0) {
        return res.status(404).json({ message: "지원자를 찾을 수 없습니다." });
      }

      // Create notifications for each applicant
      const notifications = await Promise.all(
        applicant_idxs.map((idx: number) => {
          const member_idx = idx;
          return storage.createNotification({
            member_idx: member_idx,
            title: "새로운 메시지",
            body: message,
            is_read: 'N',
            created_at: new Date()
          });
        })
      );

      console.log(`알림 ${notifications.length}개 전송됨`);
      return res.json({ message: "알림이 전송되었습니다.", count: notifications.length });
    } catch (error) {
      console.error("알림 전송 에러:", error);
      return res.status(500).json({ message: "알림 전송 중 오류가 발생했습니다." });
    }
  });

  return httpServer;
}
