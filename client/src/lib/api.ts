import { Member } from "@shared/schema";

export async function apiLogin(mb_id: string, mb_password: string): Promise<Member> {
  const apiUrl = `${window.location.protocol}//${window.location.hostname}:3000/api/login`;
  
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ mb_id, mb_password }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "로그인에 실패했습니다.");
  }

  return res.json();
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
