import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, User, Phone, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import LoginLayout from './login-layout';

const findPasswordSchema = z.object({
  mb_id: z.string().min(1, "아이디를 입력해주세요."),
  mb_hp: z.string().min(10, "휴대폰 번호를 입력해주세요."),
  new_password: z.string().min(6, "새 비밀번호는 최소 6자 이상이어야 합니다."),
  new_password_confirm: z.string(),
}).refine((data) => data.new_password === data.new_password_confirm, {
  message: "비밀번호가 일치하지 않습니다.",
  path: ["new_password_confirm"],
});

type FindPasswordFormValues = z.infer<typeof findPasswordSchema>;

export default function FindPassword() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isReset, setIsReset] = useState(false);

  const form = useForm<FindPasswordFormValues>({
    resolver: zodResolver(findPasswordSchema),
    defaultValues: {
      mb_id: '',
      mb_hp: '',
      new_password: '',
      new_password_confirm: '',
    },
  });

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>, fieldName: 'mb_id' | 'new_password' | 'new_password_confirm') => {
    if (fieldName === 'mb_id' || fieldName === 'new_password' || fieldName === 'new_password_confirm') {
      const value = e.currentTarget.value;
      const englishOnly = value.replace(/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g, '');
      e.currentTarget.value = englishOnly;
      form.setValue(fieldName, englishOnly);
    }
  };

  const onSubmit = async (data: FindPasswordFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mb_id: data.mb_id,
          mb_hp: data.mb_hp,
          new_password: data.new_password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '비밀번호 변경에 실패했습니다.');
      }

      setIsReset(true);
      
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

  if (isReset) {
    return (
      <LoginLayout 
        title="비밀번호 변경 완료"
        subtitle="비밀번호가 성공적으로 변경되었습니다."
        type="user"
      >
        <div className="space-y-6">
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

  return (
    <LoginLayout 
      title="비밀번호 찾기"
      subtitle="새로운 비밀번호를 설정해주세요."
      type="user"
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="mb_id" className="text-sm font-medium">아이디 *</Label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="mb_id"
              placeholder="아이디"
              className="pl-9"
              onCompositionEnd={(e) => handleCompositionEnd(e, 'mb_id')}
              {...form.register("mb_id")}
              data-testid="input-mb_id-find-password"
            />
          </div>
          {form.formState.errors.mb_id && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_id.message}</p>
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
              data-testid="input-mb_hp-find-password"
            />
          </div>
          {form.formState.errors.mb_hp && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_hp.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="new_password" className="text-sm font-medium">새 비밀번호 *</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="new_password"
              type="password"
              placeholder="6자 이상"
              className="pl-9"
              onCompositionEnd={(e) => handleCompositionEnd(e, 'new_password')}
              {...form.register("new_password")}
              data-testid="input-new_password"
            />
          </div>
          {form.formState.errors.new_password && (
            <p className="text-sm text-destructive">{form.formState.errors.new_password.message}</p>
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
              {...form.register("new_password_confirm")}
              data-testid="input-new_password_confirm"
            />
          </div>
          {form.formState.errors.new_password_confirm && (
            <p className="text-sm text-destructive">{form.formState.errors.new_password_confirm.message}</p>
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
            onClick={() => setLocation('/find-id')}
            className="text-blue-600 hover:underline"
            data-testid="link-to-find-id"
          >
            아이디 찾기
          </button>
        </div>
      </form>
    </LoginLayout>
  );
}
