export interface Member {
  idx: number;
  mb_id: string;
  mb_password: string; // Plaintext for mock only
  mb_name: string;
  mb_nick: string;
  mb_type: 'A' | 'U' | 'J' | 'H' | 'E';
  mb_email: string;
  mb_level: number;
  mb_datetime: string;
  role_name: string;
}

const mockMembers: Member[] = [
  // Admin (관리자) - 'A'
  {
    idx: 1,
    mb_id: 'admin01',
    mb_password: 'password123',
    mb_name: '김관리OK',
    mb_nick: '슈퍼관리자',
    mb_type: 'A',
    mb_email: 'admin01@example.com',
    mb_level: 10.00,
    mb_datetime: '2023-01-01 09:00:00',
    role_name: '최고 관리자'
  },
  {
    idx: 2,
    mb_id: 'admin02',
    mb_password: 'password123',
    mb_name: '이운영',
    mb_nick: '시스템운영',
    mb_type: 'A',
    mb_email: 'admin02@example.com',
    mb_level: 9.00,
    mb_datetime: '2023-01-02 10:00:00',
    role_name: '시스템 관리자'
  },

  // General User (일반회원) - 'U'
  {
    idx: 3,
    mb_id: 'user01',
    mb_password: 'password123',
    mb_name: '홍길동',
    mb_nick: '길동이',
    mb_type: 'U',
    mb_email: 'user01@example.com',
    mb_level: 1.00,
    mb_datetime: '2023-02-01 14:00:00',
    role_name: '일반 회원'
  },
  {
    idx: 4,
    mb_id: 'user02',
    mb_password: 'password123',
    mb_name: '김철수',
    mb_nick: '철수',
    mb_type: 'U',
    mb_email: 'user02@example.com',
    mb_level: 2.00,
    mb_datetime: '2023-02-05 11:30:00',
    role_name: '일반 회원'
  },

  // Operator (운영회원) - 'J'
  {
    idx: 5,
    mb_id: 'oper01',
    mb_password: 'password123',
    mb_name: '박운영',
    mb_nick: '매니저1',
    mb_type: 'J',
    mb_email: 'oper01@example.com',
    mb_level: 5.00,
    mb_datetime: '2023-03-01 09:00:00',
    role_name: '운영 매니저'
  },
  {
    idx: 6,
    mb_id: 'oper02',
    mb_password: 'password123',
    mb_name: '최지원',
    mb_nick: '매니저2',
    mb_type: 'J',
    mb_email: 'oper02@example.com',
    mb_level: 5.00,
    mb_datetime: '2023-03-05 15:45:00',
    role_name: '운영 매니저'
  },

  // Partner (협력회원) - 'H'
  {
    idx: 7,
    mb_id: 'partner01',
    mb_password: 'password123',
    mb_name: '강협력',
    mb_nick: '파트너사1',
    mb_type: 'H',
    mb_email: 'partner01@example.com',
    mb_level: 3.00,
    mb_datetime: '2023-04-01 10:00:00',
    role_name: '비즈니스 파트너'
  },
  {
    idx: 8,
    mb_id: 'partner02',
    mb_password: 'password123',
    mb_name: '조상생',
    mb_nick: '파트너사2',
    mb_type: 'H',
    mb_email: 'partner02@example.com',
    mb_level: 3.00,
    mb_datetime: '2023-04-10 13:20:00',
    role_name: '비즈니스 파트너'
  },

  // Withdrawn (탈퇴회원) - 'E'
  {
    idx: 9,
    mb_id: 'leave01',
    mb_password: 'password123',
    mb_name: '나탈퇴',
    mb_nick: '떠난사람',
    mb_type: 'E',
    mb_email: 'leave01@example.com',
    mb_level: 0.00,
    mb_datetime: '2022-01-01 00:00:00',
    role_name: '탈퇴 회원'
  },
  {
    idx: 10,
    mb_id: 'leave02',
    mb_password: 'password123',
    mb_name: '장삭제',
    mb_nick: '삭제됨',
    mb_type: 'E',
    mb_email: 'leave02@example.com',
    mb_level: 0.00,
    mb_datetime: '2022-05-05 00:00:00',
    role_name: '탈퇴 회원'
  }
];

export function findMember(id: string): Member | undefined {
  return mockMembers.find(m => m.mb_id === id);
}
