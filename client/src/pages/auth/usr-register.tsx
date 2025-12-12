import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, User, Lock, Phone, FileText, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import LoginLayout from './login-layout';

// 주민번호 체크디지트 검증 함수
const validatePersonId = (personId: string): boolean => {
  if (!personId || personId.length !== 13) return false;
  if (!/^\d{13}$/.test(personId)) return false;

  const digits = personId.split('').map(Number);
  const weights = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5];
  
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += digits[i] * weights[i];
  }
  
  const checkDigit = (11 - (sum % 11)) % 10;
  return checkDigit === digits[12];
};

const registerSchema = z.object({
  mb_id: z.string().min(4, "아이디는 최소 4자 이상이어야 합니다.").max(20, "아이디는 20자 이하여야 합니다."),
  mb_password: z.string().min(6, "비밀번호는 최소 6자 이상이어야 합니다."),
  mb_password_confirm: z.string(),
  mb_name: z.string().min(2, "이름을 입력해주세요."),
  mb_hp: z.string().min(10, "휴대폰 번호를 입력해주세요."),
  mb_personid: z.string().length(13, "주민번호는 13자여야 합니다."),
  mb_sex: z.enum(['M', 'F'], { message: "성별을 선택해주세요." }),
}).refine((data) => data.mb_password === data.mb_password_confirm, {
  message: "비밀번호가 일치하지 않습니다.",
  path: ["mb_password_confirm"],
}).refine((data) => validatePersonId(data.mb_personid), {
  message: "올바른 주민번호가 아닙니다.",
  path: ["mb_personid"],
});

const authCodeSchema = z.object({
  auth_code: z.string().length(4, "인증번호는 4자리입니다."),
});

type RegisterFormValues = z.infer<typeof registerSchema>;
type AuthCodeFormValues = z.infer<typeof authCodeSchema>;

export default function UsrRegister() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthRequested, setIsAuthRequested] = useState(false);
  const [isAuthVerified, setIsAuthVerified] = useState(false);
  const [step, setStep] = useState<'info' | 'complete'>('info');
  const [formData, setFormData] = useState<Partial<RegisterFormValues>>();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      mb_id: '',
      mb_password: '',
      mb_password_confirm: '',
      mb_name: '',
      mb_hp: '',
      mb_personid: '',
      mb_sex: 'M',
    },
  });

  const authCodeForm = useForm<AuthCodeFormValues>({
    resolver: zodResolver(authCodeSchema),
    defaultValues: { auth_code: '' },
  });

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>, fieldName: keyof RegisterFormValues) => {
    const value = e.currentTarget.value;
    if (fieldName === 'mb_id' || fieldName === 'mb_password' || fieldName === 'mb_password_confirm') {
      const englishOnly = value.replace(/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g, '');
      e.currentTarget.value = englishOnly;
      form.setValue(fieldName as any, englishOnly);
    }
  };

  // 인증요청: 휴대폰/주민번호 중복 체크 및 SMS 발송
  const onAuthRequest = async (data: RegisterFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/register/send-auth-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mb_id: data.mb_id,
          mb_hp: data.mb_hp,
          mb_personid: data.mb_personid,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '인증요청에 실패했습니다.');
      }

      setFormData(data);
      setIsAuthRequested(true);
      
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

  // 인증번호 검증만 수행
  const onAuthSubmit = async (data: AuthCodeFormValues) => {
    setIsLoading(true);
    
    try {
      const verifyResponse = await fetch('/api/register/verify-auth-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mb_hp: formData?.mb_hp,
          auth_code: data.auth_code,
        }),
      });

      if (!verifyResponse.ok) {
        const error = await verifyResponse.json();
        throw new Error(error.message || '인증번호가 일치하지 않습니다.');
      }

      setIsAuthVerified(true);
      toast({
        title: "인증 성공",
        description: "인증이 완료되었습니다. 회원가입 버튼을 클릭해주세요.",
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

  // 회원가입 수행
  const onRegisterSubmit = async () => {
    setIsLoading(true);
    
    try {
      const registerResponse = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mb_id: formData?.mb_id,
          mb_password: formData?.mb_password,
          mb_name: formData?.mb_name,
          mb_hp: formData?.mb_hp,
          mb_personid: formData?.mb_personid,
          mb_sex: formData?.mb_sex,
          mb_nick: formData?.mb_name,
          mb_type: 'U',
          mb_datetime: new Date().toISOString(),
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
        }),
      });

      if (!registerResponse.ok) {
        const error = await registerResponse.json();
        throw new Error(error.message || '회원가입에 실패했습니다.');
      }

      setStep('complete');
      toast({
        title: "회원가입 성공",
        description: "회원가입이 완료되었습니다.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "회원가입 실패",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1: 기본정보 입력 + 인증번호 입력
  if (step === 'info') {
    return (
      <LoginLayout 
        title="회원가입"
        subtitle="새로운 계정을 생성하세요."
        type="user"
      >
        <form onSubmit={form.handleSubmit(onAuthRequest)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mb_id" className="text-sm font-medium">아이디 *</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="mb_id"
                placeholder="4-20자 영문/숫자"
                className="pl-9"
                onCompositionEnd={(e) => handleCompositionEnd(e, 'mb_id')}
                {...form.register("mb_id")}
                data-testid="input-mb_id"
                disabled={isAuthRequested}
              />
            </div>
            {form.formState.errors.mb_id && (
              <p className="text-sm text-destructive">{form.formState.errors.mb_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mb_password" className="text-sm font-medium">비밀번호 *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="mb_password"
                type="password"
                placeholder="6자 이상"
                className="pl-9"
                onCompositionEnd={(e) => handleCompositionEnd(e, 'mb_password')}
                {...form.register("mb_password")}
                data-testid="input-mb_password"
                disabled={isAuthRequested}
              />
            </div>
            {form.formState.errors.mb_password && (
              <p className="text-sm text-destructive">{form.formState.errors.mb_password.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mb_password_confirm" className="text-sm font-medium">비밀번호 확인 *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="mb_password_confirm"
                type="password"
                placeholder="비밀번호 확인"
                className="pl-9"
                {...form.register("mb_password_confirm")}
                data-testid="input-mb_password_confirm"
                disabled={isAuthRequested}
              />
            </div>
            {form.formState.errors.mb_password_confirm && (
              <p className="text-sm text-destructive">{form.formState.errors.mb_password_confirm.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mb_name" className="text-sm font-medium">이름 *</Label>
            <Input
              id="mb_name"
              placeholder="이름"
              {...form.register("mb_name")}
              data-testid="input-mb_name"
              disabled={isAuthRequested}
            />
            {form.formState.errors.mb_name && (
              <p className="text-sm text-destructive">{form.formState.errors.mb_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mb_personid" className="text-sm font-medium">주민번호 *</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="mb_personid"
                placeholder="13자리 숫자"
                className="pl-9"
                maxLength={13}
                {...form.register("mb_personid")}
                data-testid="input-mb_personid"
                disabled={isAuthRequested}
              />
            </div>
            {form.formState.errors.mb_personid && (
              <p className="text-sm text-destructive">{form.formState.errors.mb_personid.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mb_hp" className="text-sm font-medium">휴대폰번호 *</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="mb_hp"
                  placeholder="01012345678"
                  className="pl-9"
                  {...form.register("mb_hp")}
                  data-testid="input-mb_hp"
                  disabled={isAuthRequested}
                />
              </div>
              {!isAuthVerified && (
                <Button 
                  type="button"
                  onClick={form.handleSubmit(onAuthRequest)}
                  className="bg-blue-600 hover:bg-blue-700 px-4"
                  disabled={isLoading || isAuthRequested}
                  data-testid="button-send-auth"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </>
                  ) : isAuthRequested ? (
                    "인증요청중"
                  ) : (
                    "인증요청"
                  )}
                </Button>
              )}
            </div>
            {form.formState.errors.mb_hp && (
              <p className="text-sm text-destructive">{form.formState.errors.mb_hp.message}</p>
            )}
          </div>

          {isAuthRequested && !isAuthVerified && (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="auth_code"
                  placeholder="0000"
                  maxLength={4}
                  {...authCodeForm.register("auth_code")}
                  data-testid="input-auth_code-register"
                  className="pr-12"
                />
              </div>
              <Button 
                type="button"
                onClick={authCodeForm.handleSubmit(onAuthSubmit)}
                className="bg-blue-600 hover:bg-blue-700 px-6"
                disabled={isLoading}
                data-testid="button-verify-auth-register"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </>
                ) : (
                  "인증확인"
                )}
              </Button>
            </div>
          )}

          {isAuthRequested && authCodeForm.formState.errors.auth_code && (
            <p className="text-sm text-destructive">{authCodeForm.formState.errors.auth_code.message}</p>
          )}

          <div className="space-y-2">
            <Label htmlFor="mb_sex" className="text-sm font-medium">성별 *</Label>
            <select
              id="mb_sex"
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
              {...form.register("mb_sex")}
              data-testid="select-mb_sex"
              disabled={isAuthRequested}
            >
              <option value="M">남성</option>
              <option value="F">여성</option>
            </select>
            {form.formState.errors.mb_sex && (
              <p className="text-sm text-destructive">{form.formState.errors.mb_sex.message}</p>
            )}
          </div>

          {!isAuthRequested && (
            <div className="text-center text-sm">
              <span className="text-slate-500">이미 계정이 있으신가요? </span>
              <button
                type="button"
                onClick={() => setLocation('/usr/login')}
                className="text-blue-600 hover:underline font-medium"
                data-testid="link-to-login"
              >
                로그인
              </button>
            </div>
          )}

          {isAuthVerified && (
            <Button 
              type="button"
              onClick={onRegisterSubmit}
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={isLoading}
              data-testid="button-register-submit"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  가입 중...
                </>
              ) : (
                "회원가입"
              )}
            </Button>
          )}
        </form>
      </LoginLayout>
    );
  }

  // Step 2: 완료
  return (
    <LoginLayout 
      title="회원가입 완료"
      subtitle="환영합니다!"
      type="user"
    >
      <div className="space-y-6">
        <div className="flex justify-center">
          <CheckCircle className="w-16 h-16 text-green-600" />
        </div>
        
        <div className="bg-green-50 p-6 rounded-lg text-center">
          <p className="text-green-600 font-medium">회원가입이 완료되었습니다.</p>
          <p className="text-sm text-slate-600 mt-2">로그인하여 서비스를 이용해주세요.</p>
        </div>

        <Button 
          onClick={() => setLocation('/usr/login')}
          className="w-full bg-blue-600 hover:bg-blue-700"
          data-testid="button-go-to-login-after-register"
        >
          로그인 페이지로
        </Button>
      </div>
    </LoginLayout>
  );
}
