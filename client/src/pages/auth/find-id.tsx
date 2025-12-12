import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, User, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import LoginLayout from './login-layout';

const findIdSchema = z.object({
  mb_name: z.string().min(2, "이름을 입력해주세요."),
  mb_hp: z.string().min(10, "휴대폰 번호를 입력해주세요."),
});

type FindIdFormValues = z.infer<typeof findIdSchema>;

export default function FindId() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [foundId, setFoundId] = useState<string | null>(null);

  const form = useForm<FindIdFormValues>({
    resolver: zodResolver(findIdSchema),
    defaultValues: {
      mb_name: '',
      mb_hp: '',
    },
  });

  const onSubmit = async (data: FindIdFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/find-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '아이디를 찾을 수 없습니다.');
      }

      const result = await response.json();
      setFoundId(result.mb_id);
      
      toast({
        title: "아이디 찾기 성공",
        description: `아이디: ${result.mb_id}`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "아이디 찾기 실패",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (foundId) {
    return (
      <LoginLayout 
        title="아이디 찾기 완료"
        subtitle="회원님의 아이디입니다."
        type="user"
      >
        <div className="space-y-6">
          <div className="bg-blue-50 p-6 rounded-lg text-center">
            <p className="text-sm text-slate-600 mb-2">찾은 아이디</p>
            <p className="text-3xl font-bold text-blue-600">{foundId}</p>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={() => setLocation('/usr/login')}
              className="w-full bg-blue-600 hover:bg-blue-700"
              data-testid="button-go-to-login"
            >
              로그인 페이지로
            </Button>
            <Button 
              onClick={() => setLocation('/find-password')}
              variant="outline"
              className="w-full"
              data-testid="button-go-to-find-password"
            >
              비밀번호 찾기
            </Button>
          </div>
        </div>
      </LoginLayout>
    );
  }

  return (
    <LoginLayout 
      title="아이디 찾기"
      subtitle="가입할 때 등록한 정보를 입력해주세요."
      type="user"
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="mb_name" className="text-sm font-medium">이름 *</Label>
          <Input
            id="mb_name"
            placeholder="이름"
            {...form.register("mb_name")}
            data-testid="input-mb_name-find-id"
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
              data-testid="input-mb_hp-find-id"
            />
          </div>
          {form.formState.errors.mb_hp && (
            <p className="text-sm text-destructive">{form.formState.errors.mb_hp.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading} data-testid="button-find-id">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              찾는 중...
            </>
          ) : (
            "아이디 찾기"
          )}
        </Button>

        <div className="flex gap-3 justify-center text-sm">
          <button
            type="button"
            onClick={() => setLocation('/usr/login')}
            className="text-blue-600 hover:underline"
            data-testid="link-to-login-find-id"
          >
            로그인
          </button>
          <span className="text-gray-300">|</span>
          <button
            type="button"
            onClick={() => setLocation('/usr/register')}
            className="text-blue-600 hover:underline"
            data-testid="link-to-register-find-id"
          >
            회원가입
          </button>
        </div>
      </form>
    </LoginLayout>
  );
}
