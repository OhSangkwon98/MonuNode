import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Save, Upload, FileText, X, CheckCircle } from 'lucide-react';
import { NaverAddressSearch } from '@/components/ui/naver-address-search';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ProfileFormData {
  mb_name: string;
  mb_nick: string;
  mb_sex: string;
  mb_hp: string;
  mb_zip: string;
  mb_addr1: string;
  mb_addr2: string;
  mb_bank: string;
  mb_bankno: string;
  mb_bankuser: string;
  mb_country: string;
}

interface DocumentFile {
  type: 'id_card' | 'safety_cert' | 'business_cert';
  file?: File;
  preview?: string;
  isLoading?: boolean;
  error?: string;
  data?: Record<string, any>;
  isRegistered?: boolean;
  registeredData?: Record<string, any>;
}

export default function UsrProfile() {
  const { user, login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [bankCodes, setBankCodes] = useState<{ code: string; codenm: string }[]>([]);
  const [documents, setDocuments] = useState<Record<string, DocumentFile>>({
    id_card: { type: 'id_card' },
    safety_cert: { type: 'safety_cert' },
    business_cert: { type: 'business_cert' }
  });
  
  const [formData, setFormData] = useState<ProfileFormData>({
    mb_name: '',
    mb_nick: '',
    mb_sex: 'M',
    mb_hp: '',
    mb_zip: '',
    mb_addr1: '',
    mb_addr2: '',
    mb_bank: '',
    mb_bankno: '',
    mb_bankuser: '',
    mb_country: 'L',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        mb_name: user.mb_name || '',
        mb_nick: user.mb_nick || '',
        mb_sex: user.mb_sex || 'M',
        mb_hp: user.mb_hp || '',
        mb_zip: user.mb_zip || '',
        mb_addr1: user.mb_addr1 || '',
        mb_addr2: user.mb_addr2 || '',
        mb_bank: user.mb_bank || '',
        mb_bankno: user.mb_bankno || '',
        mb_bankuser: user.mb_bankuser || '',
        mb_country: user.mb_country || 'L',
      });
    }
  }, [user]);

  useEffect(() => {
    fetch('/api/codes/group/11')
      .then(res => res.json())
      .then(data => {
        const codes = data.filter((c: any) => c.code !== '0');
        setBankCodes(codes);
      })
      .catch(err => console.error('Failed to load bank codes:', err));
  }, []);

  useEffect(() => {
    if (user?.idx) {
      // 등록된 문서 조회
      fetch(`/api/members/${user.idx}/documents`)
        .then(res => res.json())
        .then((licenses: any[]) => {
          const docMap: Record<string, DocumentFile> = {
            id_card: { type: 'id_card' },
            safety_cert: { type: 'safety_cert' },
            business_cert: { type: 'business_cert' }
          };

          licenses.forEach((license) => {
            // documentType을 화면의 문서 타입에 매핑
            if (['driver_license', 'resident_card', 'alien_card', 'passport'].includes(license.documentType)) {
              docMap.id_card = {
                type: 'id_card',
                isRegistered: true,
                registeredData: license
              };
            } else if (license.documentType === 'safety_training') {
              docMap.safety_cert = {
                type: 'safety_cert',
                isRegistered: true,
                registeredData: license
              };
            } else if (license.documentType === 'business_registration') {
              docMap.business_cert = {
                type: 'business_cert',
                isRegistered: true,
                registeredData: license
              };
            }
          });

          setDocuments(docMap);
        })
        .catch(err => console.error('Failed to load documents:', err));
    }
  }, [user?.idx]);

  if (!user || (user.mb_type !== 'U' && user.mb_type !== 'H')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-2">로그인이 필요합니다</h1>
          <Button onClick={() => setLocation('/usr/login')}>로그인 페이지로 이동</Button>
        </div>
      </div>
    );
  }

  const handleChange = (field: keyof ProfileFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDocumentUpload = async (docType: string, file: File) => {
    if (!file) return;

    setDocuments(prev => ({
      ...prev,
      [docType]: { ...prev[docType], isLoading: true, error: '' }
    }));

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('documentType', docType);
      formData.append('memberIdx', String(user?.idx || 0));

      const response = await fetch('/api/members/upload-document', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        const preview = URL.createObjectURL(file);
        setDocuments(prev => ({
          ...prev,
          [docType]: {
            ...prev[docType],
            file,
            preview,
            data: result.data,
            isLoading: false
          }
        }));
        toast({
          title: '업로드 성공',
          description: '문서가 업로드되었습니다.'
        });
      } else {
        setDocuments(prev => ({
          ...prev,
          [docType]: {
            ...prev[docType],
            isLoading: false,
            error: result.error || '업로드 실패'
          }
        }));
        toast({
          variant: 'destructive',
          title: '업로드 실패',
          description: result.error || '다시 시도해주세요.'
        });
      }
    } catch (error) {
      setDocuments(prev => ({
        ...prev,
        [docType]: {
          ...prev[docType],
          isLoading: false,
          error: '업로드 중 오류가 발생했습니다.'
        }
      }));
      toast({
        variant: 'destructive',
        title: '오류',
        description: '파일 업로드 중 오류가 발생했습니다.'
      });
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/members/${user.idx}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error('개인정보 수정에 실패했습니다.');
      }

      const updatedMember = await res.json();
      login(updatedMember);
      
      toast({
        title: '저장 완료',
        description: '개인정보가 수정되었습니다.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: '오류',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setLocation('/usr/job-staff')}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="font-bold text-lg">개인정보</h1>
          </div>
          <Button 
            onClick={handleSubmit} 
            disabled={isLoading}
            data-testid="button-save"
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Save className="h-4 w-4 mr-1" />
            저장
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto max-w-2xl mx-auto w-full px-4 py-6">
        <div className="bg-white rounded-lg border p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-4">기본 정보</h2>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label>아이디</Label>
                  <Input 
                    value={user.mb_id} 
                    disabled 
                    className="bg-gray-100"
                    data-testid="input-mb-id"
                  />
                </div>
                <div className="flex-1">
                  <Label>회원번호</Label>
                  <Input 
                    value={user.mb_unid || ''} 
                    disabled 
                    className="bg-gray-100"
                    data-testid="input-mb-unid"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <Label>이름</Label>
                  <Input 
                    value={formData.mb_name}
                    onChange={(e) => handleChange('mb_name', e.target.value)}
                    data-testid="input-mb-name"
                  />
                </div>
                <div className="flex-1">
                  <Label>닉네임</Label>
                  <Input 
                    value={formData.mb_nick}
                    onChange={(e) => handleChange('mb_nick', e.target.value)}
                    data-testid="input-mb-nick"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <Label>성별</Label>
                  <Select value={formData.mb_sex} onValueChange={(v) => handleChange('mb_sex', v)}>
                    <SelectTrigger data-testid="select-mb-sex">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">남성</SelectItem>
                      <SelectItem value="F">여성</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <Label>국적</Label>
                  <Select value={formData.mb_country} onValueChange={(v) => handleChange('mb_country', v)}>
                    <SelectTrigger data-testid="select-mb-country">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">내국인</SelectItem>
                      <SelectItem value="F">외국인</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>휴대폰</Label>
                <Input 
                  value={formData.mb_hp}
                  onChange={(e) => handleChange('mb_hp', e.target.value)}
                  placeholder="01012345678"
                  data-testid="input-mb-hp"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold mb-4">주소 정보</h2>
            <div className="space-y-4">
              <div>
                <Label>주소</Label>
                <NaverAddressSearch
                  value={formData.mb_addr1}
                  onChange={(address) => handleChange('mb_addr1', address)}
                  placeholder="주소 검색"
                  data-testid="input-mb-addr1"
                />
              </div>
              <div>
                <Label>상세주소</Label>
                <Input 
                  value={formData.mb_addr2}
                  onChange={(e) => handleChange('mb_addr2', e.target.value)}
                  data-testid="input-mb-addr2"
                />
              </div>
              <div className="w-32">
                <Label>우편번호</Label>
                <Input 
                  value={formData.mb_zip}
                  onChange={(e) => handleChange('mb_zip', e.target.value)}
                  data-testid="input-mb-zip"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold mb-4">증빙서류</h2>
            <div className="space-y-4">
              {(['id_card', 'safety_cert', 'business_cert'] as const).map((docType) => (
                <div key={docType}>
                  <Label>
                    {docType === 'id_card' && '신분증'}
                    {docType === 'safety_cert' && '안전교육이수증'}
                    {docType === 'business_cert' && '사업자등록증'}
                  </Label>
                  {documents[docType]?.preview ? (
                    <div className="mt-2 relative">
                      <img
                        src={documents[docType].preview}
                        alt="preview"
                        className="w-full max-h-48 object-cover rounded-lg border"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => {
                          setDocuments(prev => ({
                            ...prev,
                            [docType]: { type: docType as any }
                          }));
                        }}
                        data-testid={`button-remove-${docType}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      {documents[docType]?.data && (
                        <div className="mt-2 text-sm text-gray-600 bg-blue-50 p-3 rounded max-h-48 overflow-y-auto">
                          <div className="font-semibold mb-2">인식된 정보:</div>
                          {documents[docType].data?.documentType && <div>문서유형: {documents[docType].data.documentType}</div>}
                          {documents[docType].data?.name && <div>이름: {documents[docType].data.name}</div>}
                          {documents[docType].data?.personalId && <div>번호: {documents[docType].data.personalId}</div>}
                          {documents[docType].data?.issueDate && <div>발급일: {documents[docType].data.issueDate}</div>}
                          {documents[docType].data?.authority && <div>발급기관: {documents[docType].data.authority}</div>}
                          {documents[docType].data?.address && <div>주소: {documents[docType].data.address}</div>}
                          {documents[docType].data?.expiryDate && <div>만료일: {documents[docType].data.expiryDate}</div>}
                          {documents[docType].data?.visaStatus && <div>체류자격: {documents[docType].data.visaStatus}</div>}
                          {documents[docType].data?.nationality && <div>국적: {documents[docType].data.nationality}</div>}
                          {documents[docType].data?.representative && <div>대표자: {documents[docType].data.representative}</div>}
                          {documents[docType].data?.businessType && <div>업태: {documents[docType].data.businessType}</div>}
                          {documents[docType].data?.businessCategory && <div>종목: {documents[docType].data.businessCategory}</div>}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className={`mt-2 border-2 border-dashed rounded-lg p-4 ${documents[docType]?.isRegistered ? 'border-green-300 bg-green-50' : 'border-gray-300'}`}>
                      {documents[docType]?.isLoading ? (
                        <div className="flex items-center justify-center gap-2 text-gray-500">
                          <div className="animate-spin">⏳</div>
                          <span className="text-sm">처리 중...</span>
                        </div>
                      ) : documents[docType]?.error ? (
                        <div className="text-red-600 text-sm">{documents[docType].error}</div>
                      ) : documents[docType]?.isRegistered ? (
                        <div className="flex items-center justify-center gap-2 text-green-600">
                          <CheckCircle className="h-5 w-5" />
                          <span className="text-sm font-medium">✓ 등록됨</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2 text-gray-500">
                          <Upload className="h-5 w-5" />
                          <span className="text-sm">이미지를 업로드하세요</span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id={`${docType}-upload`}
                        data-testid={`input-${docType}`}
                        onChange={(e) => {
                          const file = e.currentTarget.files?.[0];
                          if (file) {
                            handleDocumentUpload(docType, file);
                          }
                        }}
                      />
                      <label
                        htmlFor={`${docType}-upload`}
                        className="mt-2 block w-full text-center cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100">
                          <FileText className="h-4 w-4" />
                          파일 선택
                        </span>
                      </label>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold mb-4">계좌 정보</h2>
            <div className="space-y-4">
              <div>
                <Label>은행</Label>
                <Select value={formData.mb_bank} onValueChange={(v) => handleChange('mb_bank', v)}>
                  <SelectTrigger data-testid="select-mb-bank">
                    <SelectValue placeholder="은행 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {bankCodes.map((bank) => (
                      <SelectItem key={bank.code} value={bank.code}>
                        {bank.codenm}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>계좌번호</Label>
                <Input 
                  value={formData.mb_bankno}
                  onChange={(e) => handleChange('mb_bankno', e.target.value)}
                  placeholder="숫자만 입력"
                  data-testid="input-mb-bankno"
                />
              </div>
              <div>
                <Label>예금주</Label>
                <Input 
                  value={formData.mb_bankuser}
                  onChange={(e) => handleChange('mb_bankuser', e.target.value)}
                  data-testid="input-mb-bankuser"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
