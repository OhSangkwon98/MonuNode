import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, User, Lock } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { apiLogin } from '@/lib/api';
import LoginLayout from './login-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  mb_id: z.string().min(1, "아이디를 입력해주세요."),
  mb_password: z.string().min(1, "비밀번호를 입력해주세요."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function UsrLogin() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      mb_id: '',
      mb_password: '',
    },
  });

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>, fieldName: 'mb_id' | 'mb_password') => {
    const value = e.currentTarget.value;
    const englishOnly = value.replace(/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g, '');
    e.currentTarget.value = englishOnly;
    form.setValue(fieldName, englishOnly);
  };

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    
    try {
      const member = await apiLogin(data.mb_id, data.mb_password);

      // 1. Check if withdrawn first
      if (member.mb_type === 'E') {
        toast({
          variant: "destructive",
          title: "로그인 불가",
          description: "탈퇴한 회원입니다. 로그인이 차단되었습니다.",
        });
        setIsLoading(false);
        return;
      }

      // 2. Check permissions for User login (U or H)
      if (member.mb_type !== 'U' && member.mb_type !== 'H') {
        // Depending on requirements, Admins might be able to login here too, 
        // but usually separate portals mean separate access or at least different redirects.
        // For this mock, let's restrict to U and H for the user portal as implied by the prompt structure.
        if (member.mb_type === 'A' || member.mb_type === 'J') {
           toast({
            variant: "destructive",
            title: "관리자 계정",
            description: "관리자 페이지(/adm/login)를 이용해주세요.",
          });
          setIsLoading(false);
          return;
        }
        
        // Fallback for any other type
        toast({
          variant: "destructive",
          title: "접근 권한 없음",
          description: "일반 회원 또는 협력 회원만 접근할 수 있습니다.",
        });
        setIsLoading(false);
        return;
      }

      login(member);
      toast({
        title: "로그인 성공",
        description: `${member.mb_name}님 환영합니다.`,
      });
      
      setLocation('/usr/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "로그인 실패",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (userId: string) => {
    setIsLoading(true);
    try {
      const member = await apiLogin(userId, 'password123');
      if (member.mb_type === 'E') {
        toast({
          variant: "destructive",
          title: "로그인 불가",
          description: "탈퇴한 회원입니다.",
        });
        setIsLoading(false);
        return;
      }
      if (member.mb_type !== 'U' && member.mb_type !== 'H') {
        toast({
          variant: "destructive",
          title: "접근 권한 없음",
          description: "일반 회원만 접근할 수 있습니다.",
        });
        setIsLoading(false);
        return;
      }
      login(member);
      toast({
        title: "로그인 성공",
        description: `${member.mb_name}님 환영합니다.`,
      });
      setLocation('/usr/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "로그인 실패",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <LoginLayout 
      title="회원 로그인" 
      subtitle="서비스 이용을 위해 로그인해주세요."
      type="user"
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="mb_id"
              placeholder="아이디"
              className="pl-9"
              onCompositionEnd={(e) => handleCompositionEnd(e, 'mb_id')}
              {...form.register("mb_id")}
            />
          </div>
          {form.formState.errors.mb_id && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_id.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="mb_password"
              type="password"
              placeholder="비밀번호"
              className="pl-9"
              onCompositionEnd={(e) => handleCompositionEnd(e, 'mb_password')}
              {...form.register("mb_password")}
            />
          </div>
          {form.formState.errors.mb_password && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_password.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              로그인 중...
            </>
          ) : (
            "로그인"
          )}
        </Button>

        <div className="space-y-2">
          <p className="text-xs text-slate-500 text-center">빠른 로그인</p>
          <Button 
            type="button"
            onClick={() => handleQuickLogin('user01')}
            className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700" 
            disabled={isLoading}
            data-testid="quick-login-user01"
          >
            user01 로그인
          </Button>
        </div>

        <div className="flex flex-wrap gap-3 justify-center text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => toast({
              title: "준비 중입니다",
              description: "회원가입 페이지는 준비 중입니다."
            })}
            className="text-blue-600 hover:underline"
          >
            회원가입
          </button>
          <span className="text-gray-300">|</span>
          <button
            type="button"
            onClick={() => toast({
              title: "준비 중입니다",
              description: "아이디 찾기는 준비 중입니다."
            })}
            className="text-blue-600 hover:underline"
          >
            아이디 찾기
          </button>
          <span className="text-gray-300">|</span>
          <button
            type="button"
            onClick={() => toast({
              title: "준비 중입니다",
              description: "비밀번호 찾기는 준비 중입니다."
            })}
            className="text-blue-600 hover:underline"
          >
            비밀번호 찾기
          </button>
        </div>

        <div className="mt-4 p-4 bg-blue-50 rounded-lg text-xs text-blue-600">
          <p className="font-bold mb-2">테스트 계정 (비밀번호: password123)</p>
          <ul className="list-disc list-inside space-y-1">
            <li>일반회원: user01, user02</li>
            <li>협력회원: partner01, partner02</li>
            <li>탈퇴회원(로그인 불가): leave01</li>
          </ul>
        </div>
      </form>
    </LoginLayout>
  );
}
