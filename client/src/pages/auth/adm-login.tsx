import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, ShieldCheck, Lock } from 'lucide-react';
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

export default function AdmLogin() {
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
          description: "탈퇴한 회원입니다.",
        });
        setIsLoading(false);
        return;
      }

      // 2. Check permissions for Admin login (A, J, or H)
      if (member.mb_type !== 'A' && member.mb_type !== 'J' && member.mb_type !== 'H') {
        toast({
          variant: "destructive",
          title: "접근 권한 없음",
          description: "관리자, 운영자, 또는 파트너만 접근할 수 있습니다.",
        });
        setIsLoading(false);
        return;
      }

      login(member);
      toast({
        title: "로그인 성공",
        description: `${member.mb_name}님 환영합니다.`,
      });
      
      setLocation('/adm/dashboard');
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
      if (member.mb_type !== 'A' && member.mb_type !== 'J' && member.mb_type !== 'H') {
        toast({
          variant: "destructive",
          title: "접근 권한 없음",
          description: "관리자만 접근할 수 있습니다.",
        });
        setIsLoading(false);
        return;
      }
      login(member);
      toast({
        title: "로그인 성공",
        description: `${member.mb_name}님 환영합니다.`,
      });
      setLocation('/adm/dashboard');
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
      title="관리자 로그인" 
      subtitle="시스템 관리를 위해 로그인해주세요."
      type="admin"
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="mb_id">아이디</Label>
          <div className="relative">
            <ShieldCheck className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="mb_id"
              placeholder="admin01"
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
          <Label htmlFor="mb_password">비밀번호</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="mb_password"
              type="password"
              className="pl-9"
              onCompositionEnd={(e) => handleCompositionEnd(e, 'mb_password')}
              {...form.register("mb_password")}
            />
          </div>
          {form.formState.errors.mb_password && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_password.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800" disabled={isLoading}>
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
            onClick={() => handleQuickLogin('admin01')}
            className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700" 
            disabled={isLoading}
            data-testid="quick-login-admin01"
          >
            admin01 로그인
          </Button>
        </div>

        <div className="mt-4 p-4 bg-slate-50 rounded-lg text-xs text-slate-500">
          <p className="font-bold mb-2">테스트 계정 (비밀번호: password123)</p>
          <ul className="list-disc list-inside space-y-1">
            <li>관리자: admin01, admin02</li>
            <li>운영자: oper01, oper02</li>
          </ul>
        </div>
      </form>
    </LoginLayout>
  );
}
