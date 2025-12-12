import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, User, Phone, Lock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import LoginLayout from './login-layout';

const verifySchema = z.object({
  mb_id: z.string().min(1, "아이디를 입력해주세요."),
  mb_hp: z.string().min(10, "휴대폰 번호를 입력해주세요."),
});

const authCodeSchema = z.object({
  auth_code: z.string().length(6, "인증번호는 6자리입니다."),
});

const newPasswordSchema = z.object({
  new_password: z.string().min(6, "새 비밀번호는 최소 6자 이상이어야 합니다."),
  new_password_confirm: z.string(),
}).refine((data) => data.new_password === data.new_password_confirm, {
  message: "비밀번호가 일치하지 않습니다.",
  path: ["new_password_confirm"],
});

type VerifyFormValues = z.infer<typeof verifySchema>;
type AuthCodeFormValues = z.infer<typeof authCodeSchema>;
type NewPasswordFormValues = z.infer<typeof newPasswordSchema>;

export default function FindPassword() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'verify' | 'auth' | 'reset' | 'complete'>('verify');
  const [userData, setUserData] = useState<{ mb_id: string; mb_hp: string; mb_name?: string }>();
  const [verifyTime, setVerifyTime] = useState(0);

  const verifyForm = useForm<VerifyFormValues>({
    resolver: zodResolver(verifySchema),
    defaultValues: { mb_id: '', mb_hp: '' },
  });

  const authCodeForm = useForm<AuthCodeFormValues>({
    resolver: zodResolver(authCodeSchema),
    defaultValues: { auth_code: '' },
  });

  const newPasswordForm = useForm<NewPasswordFormValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { new_password: '', new_password_confirm: '' },
  });

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    const englishOnly = value.replace(/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g, '');
    e.currentTarget.value = englishOnly;
  };

  // Step 1: 아이디/휴대폰 검증 및 인증코드 발송
  const onVerifySubmit = async (data: VerifyFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/send-auth-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '인증 요청에 실패했습니다.');
      }

      const result = await response.json();
      setUserData({ mb_id: data.mb_id, mb_hp: data.mb_hp, mb_name: result.mb_name });
      setStep('auth');
      setVerifyTime(300); // 5분 타이머

      toast({
        title: "인증번호 전송 완료",
        description: `${data.mb_hp}(으)로 인증번호가 발송되었습니다.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "요청 실패",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: 인증번호 검증
  const onAuthCodeSubmit = async (data: AuthCodeFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/verify-auth-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mb_id: userData?.mb_id,
          auth_code: data.auth_code,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '인증번호가 일치하지 않습니다.');
      }

      setStep('reset');
      toast({
        title: "인증 완료",
        description: "새 비밀번호를 입력해주세요.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "인증 실패",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: 비밀번호 변경
  const onResetSubmit = async (data: NewPasswordFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mb_id: userData?.mb_id,
          new_password: data.new_password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '비밀번호 변경에 실패했습니다.');
      }

      setStep('complete');
      toast({
        title: "비밀번호 변경 성공",
        description: "비밀번호가 변경되었습니다.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "비밀번호 변경 실패",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1: 아이디/휴대폰 입력
  if (step === 'verify') {
    return (
      <LoginLayout 
        title="비밀번호 찾기"
        subtitle="아이디와 휴대폰번호를 입력해주세요."
        type="user"
      >
        <form onSubmit={verifyForm.handleSubmit(onVerifySubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mb_id" className="text-sm font-medium">아이디 *</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="mb_id"
                placeholder="아이디"
                className="pl-9"
                onCompositionEnd={handleCompositionEnd}
                {...verifyForm.register("mb_id")}
                data-testid="input-mb_id-find-password"
              />
            </div>
            {verifyForm.formState.errors.mb_id && (
              <p className="text-sm text-destructive">{verifyForm.formState.errors.mb_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mb_hp" className="text-sm font-medium">휴대폰번호 *</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="mb_hp"
                placeholder="01012345678"
                className="pl-9"
                {...verifyForm.register("mb_hp")}
                data-testid="input-mb_hp-find-password"
              />
            </div>
            {verifyForm.formState.errors.mb_hp && (
              <p className="text-sm text-destructive">{verifyForm.formState.errors.mb_hp.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading} data-testid="button-send-auth-code">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                전송 중...
              </>
            ) : (
              "인증요청"
            )}
          </Button>

          <div className="flex gap-3 justify-center text-sm">
            <button
              type="button"
              onClick={() => setLocation('/usr/login')}
              className="text-blue-600 hover:underline"
              data-testid="link-to-login-find-password"
            >
              로그인
            </button>
            <span className="text-gray-300">|</span>
            <button
              type="button"
              onClick={() => setLocation('/usr/register')}
              className="text-blue-600 hover:underline"
              data-testid="link-to-register-find-password"
            >
              회원가입
            </button>
          </div>
        </form>
      </LoginLayout>
    );
  }

  // Step 2: 인증번호 입력
  if (step === 'auth') {
    return (
      <LoginLayout 
        title="인증번호 입력"
        subtitle={`${userData?.mb_hp}(으)로 발송된 인증번호를 입력해주세요.`}
        type="user"
      >
        <form onSubmit={authCodeForm.handleSubmit(onAuthCodeSubmit)} className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg space-y-2">
            <p className="text-sm text-slate-600"><strong>이름:</strong> {userData?.mb_name}</p>
            <p className="text-sm text-slate-600"><strong>아이디:</strong> {userData?.mb_id}</p>
            <p className="text-sm text-slate-600"><strong>휴대폰:</strong> {userData?.mb_hp}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="auth_code" className="text-sm font-medium">인증번호 (6자리) *</Label>
            <Input
              id="auth_code"
              placeholder="000000"
              maxLength={6}
              {...authCodeForm.register("auth_code")}
              data-testid="input-auth_code"
            />
            {authCodeForm.formState.errors.auth_code && (
              <p className="text-sm text-destructive">{authCodeForm.formState.errors.auth_code.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading} data-testid="button-verify-auth-code">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                인증 중...
              </>
            ) : (
              "인증하기"
            )}
          </Button>

          <button
            type="button"
            onClick={() => setStep('verify')}
            className="w-full text-blue-600 hover:underline text-sm"
            data-testid="button-back-to-verify"
          >
            이전 단계로
          </button>
        </form>
      </LoginLayout>
    );
  }

  // Step 3: 새 비밀번호 입력
  if (step === 'reset') {
    return (
      <LoginLayout 
        title="새 비밀번호 설정"
        subtitle="안전한 비밀번호를 설정해주세요."
        type="user"
      >
        <form onSubmit={newPasswordForm.handleSubmit(onResetSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new_password" className="text-sm font-medium">새 비밀번호 *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="new_password"
                type="password"
                placeholder="6자 이상"
                className="pl-9"
                onCompositionEnd={handleCompositionEnd}
                {...newPasswordForm.register("new_password")}
                data-testid="input-new_password-reset"
              />
            </div>
            {newPasswordForm.formState.errors.new_password && (
              <p className="text-sm text-destructive">{newPasswordForm.formState.errors.new_password.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="new_password_confirm" className="text-sm font-medium">새 비밀번호 확인 *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="new_password_confirm"
                type="password"
                placeholder="새 비밀번호 확인"
                className="pl-9"
                {...newPasswordForm.register("new_password_confirm")}
                data-testid="input-new_password_confirm-reset"
              />
            </div>
            {newPasswordForm.formState.errors.new_password_confirm && (
              <p className="text-sm text-destructive">{newPasswordForm.formState.errors.new_password_confirm.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading} data-testid="button-reset-password">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                변경 중...
              </>
            ) : (
              "비밀번호 변경"
            )}
          </Button>

          <div className="flex gap-3">
            <Button 
              type="button"
              onClick={() => setLocation('/usr/login')}
              variant="outline"
              className="flex-1"
              data-testid="button-close-find-password"
            >
              로그인 페이지
            </Button>
            <Button 
              type="button"
              onClick={() => setStep('verify')}
              variant="outline"
              className="flex-1"
              data-testid="button-back-to-verify-reset"
            >
              이전 단계
            </Button>
          </div>
        </form>
      </LoginLayout>
    );
  }

  // Step 4: 완료
  return (
    <LoginLayout 
      title="비밀번호 변경 완료"
      subtitle="비밀번호가 성공적으로 변경되었습니다."
      type="user"
    >
      <div className="space-y-6">
        <div className="flex justify-center">
          <CheckCircle className="w-16 h-16 text-green-600" />
        </div>
        
        <div className="bg-green-50 p-6 rounded-lg text-center">
          <p className="text-green-600 font-medium">변경이 완료되었습니다.</p>
          <p className="text-sm text-slate-600 mt-2">새로운 비밀번호로 로그인해주세요.</p>
        </div>

        <Button 
          onClick={() => setLocation('/usr/login')}
          className="w-full bg-blue-600 hover:bg-blue-700"
          data-testid="button-go-to-login-after-reset"
        >
          로그인 페이지로
        </Button>
      </div>
    </LoginLayout>
  );
}
