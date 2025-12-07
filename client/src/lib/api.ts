import { findMember } from './mock-data';

export async function apiLogin(mb_id: string, mb_password: string) {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const member = findMember(mb_id);

  if (!member) {
    throw new Error("존재하지 않는 아이디입니다.");
  }

  if (member.mb_password !== mb_password) {
    throw new Error("비밀번호가 일치하지 않습니다.");
  }

  return member;
}

export function getRoleName(type: string): string {
  switch (type) {
    case 'A': return '관리자';
    case 'J': return '운영진';
    case 'U': return '일반회원';
    case 'H': return '협력회원';
    case 'E': return '탈퇴회원';
    default: return '회원';
  }
}
