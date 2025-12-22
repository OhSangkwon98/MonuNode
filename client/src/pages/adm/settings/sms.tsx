import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  LogOut, 
  Activity,
  Code,
  Briefcase,
  Building2,
  ChevronDown,
  Mail
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export default function SettingsSMS() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [isSystemSettingsOpen, setIsSystemSettingsOpen] = useState(true);
  
  const [enabled, setEnabled] = useState(false);
  const [scheduleTime, setScheduleTime] = useState('09:00');
  const [apiKey, setApiKey] = useState('');
  const [senderNumber, setSenderNumber] = useState('');

  if (!user || (user.mb_type !== 'A' && user.mb_type !== 'J' && user.mb_type !== 'H')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-2">접근 권한이 없습니다</h1>
          <Button onClick={() => setLocation('/adm/login')}>로그인 페이지로 이동</Button>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    toast({
      title: "설정 저장됨",
      description: "SMS 설정이 안전하게 저장되었습니다. (현재는 UI만 작동합니다)",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b h-16 flex items-center px-6 justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 text-white p-1.5 rounded">
            <LayoutDashboard size={20} />
          </div>
          <h1 className="font-bold text-lg text-slate-900">한국어 관리자 시스템</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <div className="text-sm font-medium">{user.mb_name}</div>
          </div>
          <Button variant="outline" size="sm" onClick={logout} className="text-destructive hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" />
            로그아웃
          </Button>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="w-64 bg-white border-r hidden md:block">
          <nav className="p-4 space-y-1">
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/dashboard')}>
              <LayoutDashboard className="mr-2 h-4 w-4" />
              대시보드
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link-member')}>
              <Users className="mr-2 h-4 w-4" />
              회원 관리
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link-monu')}>
              <Briefcase className="mr-2 h-4 w-4" />
              모누 인력
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link-branch')}>
              <Building2 className="mr-2 h-4 w-4" />
              모누 타인력
            </Button>
            
            <Collapsible open={isSystemSettingsOpen} onOpenChange={setIsSystemSettingsOpen}>
              <CollapsibleTrigger asChild>
                <Button 
                  variant="secondary"
                  className="w-full justify-between"
                >
                  <div className="flex items-center">
                    <Settings className="mr-2 h-4 w-4" />
                    시스템 설정
                  </div>
                  <ChevronDown 
                    className={`h-4 w-4 transition-transform ${isSystemSettingsOpen ? 'rotate-180' : ''}`}
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-1 pl-4 mt-1">
                <Button variant="ghost" className="w-full justify-start pl-4 text-sm" onClick={() => setLocation('/adm/settings/code')}>
                  <Code className="mr-2 h-4 w-4" />
                  코드관리
                </Button>
                <Button variant="ghost" className="w-full justify-start pl-4 text-sm" onClick={() => setLocation('/adm/settings/menu')}>
                  <Settings className="mr-2 h-4 w-4" />
                  메뉴관리
                </Button>
                <Button variant="ghost" className="w-full justify-start pl-4 text-sm" onClick={() => setLocation('/adm/settings/environment')}>
                  <Settings className="mr-2 h-4 w-4" />
                  환경 설정
                </Button>
                <Button variant="ghost" className="w-full justify-start pl-4 text-sm" onClick={() => setLocation('/adm/settings/permissions')}>
                  <Settings className="mr-2 h-4 w-4" />
                  권한 관리
                </Button>
                <Button variant="ghost" className="w-full justify-start pl-4 text-sm" onClick={() => setLocation('/adm/settings/logs')}>
                  <Activity className="mr-2 h-4 w-4" />
                  로그 기록
                </Button>
                <Button variant="secondary" className="w-full justify-start pl-4 text-sm">
                  <Mail className="mr-2 h-4 w-4" />
                  SMS 설정
                </Button>
              </CollapsibleContent>
            </Collapsible>
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight">SMS 자동 발송 설정</h2>
              <p className="text-muted-foreground">CsgnetAgent HTTP API 연동 및 스케줄러를 설정합니다.</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>CsgnetAgent SMS 연동 설정</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">일일 자동 발송 활성화</Label>
                    <p className="text-sm text-muted-foreground">매일 정해진 시간에 자동으로 문자를 발송합니다.</p>
                  </div>
                  <Switch checked={enabled} onCheckedChange={setEnabled} />
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="schedule-time">발송 시간</Label>
                    <Select value={scheduleTime} onValueChange={setScheduleTime}>
                      <SelectTrigger id="schedule-time">
                        <SelectValue placeholder="시간 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 24 }).map((_, i) => (
                          <SelectItem key={i} value={`${String(i).padStart(2, '0')}:00`}>
                            오전 {i}시 00분
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="api-key">API Key (또는 인증 정보)</Label>
                    <Input 
                      id="api-key" 
                      type="password" 
                      placeholder="자료 제공 후 입력 예정" 
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="sender-number">발신 번호</Label>
                    <Input 
                      id="sender-number" 
                      placeholder="02-1234-5678" 
                      value={senderNumber}
                      onChange={(e) => setSenderNumber(e.target.value)}
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <Button onClick={handleSave} className="w-full">설정 저장</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-blue-900 mb-2">💡 안내 사항</h3>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>현재는 화면 구성만 완료된 상태입니다.</li>
                  <li>추후 HTTP API Key와 상세 매뉴얼을 제공해 주시면 실제 연동이 진행됩니다.</li>
                  <li>자동 발송 목록은 데이터베이스의 예약 테이블을 기준으로 처리됩니다.</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
