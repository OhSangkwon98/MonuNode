import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, User, Lock, Phone, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import LoginLayout from './login-layout';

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
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function UsrRegister() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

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

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>, fieldName: keyof RegisterFormValues) => {
    const value = e.currentTarget.value;
    if (fieldName === 'mb_id' || fieldName === 'mb_password' || fieldName === 'mb_password_confirm') {
      const englishOnly = value.replace(/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g, '');
      e.currentTarget.value = englishOnly;
      form.setValue(fieldName as any, englishOnly);
    }
  };

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mb_id: data.mb_id,
          mb_password: data.mb_password,
          mb_name: data.mb_name,
          mb_hp: data.mb_hp,
          mb_personid: data.mb_personid,
          mb_sex: data.mb_sex,
          mb_nick: data.mb_name,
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

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '회원가입에 실패했습니다.');
      }

      toast({
        title: "회원가입 성공",
        description: "회원가입이 완료되었습니다. 로그인 페이지로 이동합니다.",
      });

      setTimeout(() => setLocation('/usr/login'), 1500);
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

  return (
    <LoginLayout 
      title="회원가입"
      subtitle="새로운 계정을 생성하세요."
      type="user"
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
          />
          {form.formState.errors.mb_name && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_name.message}</p>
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
              {...form.register("mb_hp")}
              data-testid="input-mb_hp"
            />
          </div>
          {form.formState.errors.mb_hp && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_hp.message}</p>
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
              {...form.register("mb_personid")}
              data-testid="input-mb_personid"
            />
          </div>
          {form.formState.errors.mb_personid && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_personid.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="mb_sex" className="text-sm font-medium">성별 *</Label>
          <select
            id="mb_sex"
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
            {...form.register("mb_sex")}
            data-testid="select-mb_sex"
          >
            <option value="M">남성</option>
            <option value="F">여성</option>
          </select>
          {form.formState.errors.mb_sex && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_sex.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading} data-testid="button-register">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              가입 중...
            </>
          ) : (
            "회원가입"
          )}
        </Button>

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
      </form>
    </LoginLayout>
  );
}
