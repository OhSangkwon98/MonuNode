import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Navigation, CheckCircle } from "lucide-react";
import type { Job } from "@shared/schema";
import UsrJobLayout from "./components/usr-job-layout";

interface NaverMapProps {
  latitude: number;
  longitude: number;
  address: string;
}

function NaverMap({ latitude, longitude, address }: NaverMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mapRef.current && (window as any).naver && (window as any).naver.maps) {
      const map = new (window as any).naver.maps.Map(mapRef.current, {
        center: new (window as any).naver.maps.LatLng(latitude, longitude),
        zoom: 15,
      });

      new (window as any).naver.maps.Marker({
        position: new (window as any).naver.maps.LatLng(latitude, longitude),
        map: map,
        title: address,
      });
    }
  }, [latitude, longitude, address]);

  return (
    <div
      ref={mapRef}
      style={{
        width: "100%",
        height: "400px",
        marginTop: "16px",
        border: "1px solid #e2e8f0",
        borderRadius: "8px",
        overflow: "hidden",
      }}
      data-testid="naver-map"
    />
  );
}

export default function UsrJobMyDetail() {
  const { user } = useAuth();
  const params = useParams<{ idx: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [payMethodOptions, setPayMethodOptions] = useState<
    Array<{ code: string; codenm: string }>
  >([]);
  const [beeOptions, setBeeOptions] = useState<
    Array<{ code: string; codenm: string }>
  >([]);
  const [parOptions, setParOptions] = useState<
    Array<{ code: string; codenm: string }>
  >([]);
  const [bloOptions, setBloOptions] = useState<
    Array<{ code: string; codenm: string }>
  >([]);
  const [taxOptions, setTaxOptions] = useState<
    Array<{ code: string; codenm: string }>
  >([]);

  useEffect(() => {
    loadCodeOptions();
    if (params.idx) {
      fetchJobDetail(params.idx);
    }
  }, [params.idx]);

  const loadCodeOptions = async () => {
    try {
      const [payRes, beeRes, parRes, bloRes, taxRes] = await Promise.all([
        fetch("/api/codes/group/2"),
        fetch("/api/codes/group/7"),
        fetch("/api/codes/group/8"),
        fetch("/api/codes/group/10"),
        fetch("/api/codes/group/9"),
      ]);

      if (payRes.ok) {
        const data = await payRes.json();
        setPayMethodOptions(
          data.filter((item: any) => parseInt(item.code) > 0)
        );
      }
      if (beeRes.ok) {
        const data = await beeRes.json();
        setBeeOptions(data.filter((item: any) => item.seq > 0));
      }
      if (parRes.ok) {
        const data = await parRes.json();
        setParOptions(data.filter((item: any) => item.seq > 0));
      }
      if (bloRes.ok) {
        const data = await bloRes.json();
        setBloOptions(data.filter((item: any) => item.seq > 0));
      }
      if (taxRes.ok) {
        const data = await taxRes.json();
        setTaxOptions(data.filter((item: any) => item.seq > 0));
      }
    } catch (error) {
      console.error("Failed to load code options", error);
    }
  };

  const fetchJobDetail = async (idx: string) => {
    try {
      setLoading(true);
      const userId = user?.mb_id
        ? `?userId=${encodeURIComponent(user.mb_id)}`
        : "";
      const response = await fetch(`/api/jobs/${idx}${userId}`);
      if (!response.ok) {
        throw new Error("구인 정보를 불러올 수 없습니다.");
      }
      const data = await response.json();
      setJob(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const getCodeName = (
    options: Array<{ code: string; codenm: string }>,
    code: string
  ) => {
    const found = options.find((opt) => opt.code === code);
    return found ? found.codenm : code;
  };

  const getWorkStartTime = (wfdate: string): Date | null => {
    if (!wfdate || wfdate.length < 10) return null;
    const year = parseInt(wfdate.slice(0, 4));
    const month = parseInt(wfdate.slice(4, 6));
    const day = parseInt(wfdate.slice(6, 8));
    const hour = parseInt(wfdate.slice(8, 10));
    const min = parseInt(wfdate.slice(10, 12)) || 0;
    return new Date(year, month - 1, day, hour, min);
  };

  const isFieldTripButtonEnabled = (wfdate: string): boolean => {
    const startTime = getWorkStartTime(wfdate);
    if (!startTime) return false;
    const now = new Date();
    const threeHoursBefore = new Date(startTime.getTime() - 3 * 60 * 60 * 1000);
    return now >= threeHoursBefore && now <= startTime;
  };

  const isCancelButtonEnabled = (wfdate: string): boolean => {
    const startTime = getWorkStartTime(wfdate);
    if (!startTime) return false;
    const now = new Date();
    return now <= startTime;
  };

  const handleFieldTrip = async () => {
    if (!params.idx) return;
    try {
      const response = await fetch(`/api/work/${params.idx}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'S' })
      });
      if (response.ok) {
        // 성공 시 목록으로 돌아가기
        window.history.back();
      } else {
        console.error('Failed to update work status');
      }
    } catch (err) {
      console.error('Error updating work status:', err);
    }
  };

  const handleCancel = async () => {
    if (!params.idx) return;
    try {
      const response = await fetch(`/api/work/${params.idx}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'O' })
      });
      if (response.ok) {
        // 성공 시 목록으로 돌아가기
        window.history.back();
      } else {
        console.error('Failed to update work status');
      }
    } catch (err) {
      console.error('Error updating work status:', err);
    }
  };

  return (
    <UsrJobLayout activeTab="my">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Button
            onClick={() => window.history.back()}
            className="px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap transition-colors bg-gray-600 text-white hover:bg-gray-700 cursor-pointer"
          >
            <ArrowLeft size={16} className="mr-1" />
            뒤로
          </Button>
          {job && (
            <>
              <Button
                data-testid="button-field-trip"
                onClick={handleFieldTrip}
                disabled={!isFieldTripButtonEnabled(job.wfdate)}
                className={`px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap transition-colors ${
                  isFieldTripButtonEnabled(job.wfdate)
                    ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                현장출발
              </Button>
              <Button
                data-testid="button-cancel"
                onClick={handleCancel}
                disabled={!isCancelButtonEnabled(job.wfdate)}
                className={`px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap transition-colors ${
                  isCancelButtonEnabled(job.wfdate)
                    ? 'bg-purple-600 text-white hover:bg-purple-700 cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                선택취소
              </Button>
            </>
          )}
        </div>

        {loading && (
          <div className="text-center py-12 text-slate-500">로딩 중...</div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {!loading && !error && job && (
          <Card>
            <CardHeader>
              <CardTitle data-testid="job-detail-title">{job.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label className="text-slate-500">근무 일시</Label>
                </div>
                <div className="w-[75%]">
                  <span data-testid="job-detail-workdate">
                    {job.workdate && job.wfdate && job.wtdate
                      ? `${job.workdate.slice(0, 4)}-${job.workdate.slice(4, 6)}-${job.workdate.slice(6, 8)} ${job.wfdate.slice(8, 10)}:${job.wfdate.slice(10, 12)} ~ ${job.wtdate.slice(8, 10)}:${job.wtdate.slice(10, 12)}`
                      : "-"}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label className="text-slate-500">급여</Label>
                </div>
                <div className="w-[75%]">
                  <span data-testid="job-detail-paymoney">
                    {parseInt(job.paymoney || "0").toLocaleString()}원
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label className="text-slate-500">도착지</Label>
                </div>
                <div className="w-[75%] flex items-center justify-between">
                  <div>
                    <span data-testid="job-detail-addr1">{job.addr1}</span>
                    {job.addr2 && <span className="ml-2">{job.addr2}</span>}
                  </div>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      if (job?.latitude && job?.longitude) {
                        window.open(
                          `https://map.kakao.com/link/to/${encodeURIComponent(job.addr1 || "목적지")},${job.latitude},${job.longitude}`,
                          "_blank"
                        );
                      } else if (job?.addr1) {
                        window.open(
                          `https://map.kakao.com/link/search/${encodeURIComponent(job.addr1)}`,
                          "_blank"
                        );
                      }
                    }}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Navigation size={16} className="mr-1" />
                    길찾기
                  </Button>
                </div>
              </div>

              {job.latitude && job.longitude && (
                <>
                  <Separator />
                  <NaverMap
                    latitude={parseFloat(job.latitude)}
                    longitude={parseFloat(job.longitude)}
                    address={job.addr1}
                  />
                </>
              )}

              {(job.con_bee === "1" ||
                job.con_par === "1" ||
                job.con_blo === "1" ||
                job.con_tax === "1") && (
                <>
                  <Separator />
                  <div className="flex gap-4">
                    <div className="w-[25%]">
                      <Label className="text-slate-500">특이사항</Label>
                    </div>
                    <div className="w-[75%] flex flex-wrap gap-2">
                      {job.con_bee === "1" && (
                        <span
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded-md text-sm"
                          data-testid="special-bee"
                        >
                          식비 {getCodeName(beeOptions, job.con_bee)}
                        </span>
                      )}
                      {job.con_par === "1" && (
                        <span
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md text-sm"
                          data-testid="special-par"
                        >
                          주차 {getCodeName(parOptions, job.con_par)}
                        </span>
                      )}
                      {job.con_blo === "1" && (
                        <span
                          className="px-3 py-1 bg-green-100 text-green-700 rounded-md text-sm"
                          data-testid="special-blo"
                        >
                          혈압 {getCodeName(bloOptions, job.con_blo)}
                        </span>
                      )}
                      {job.con_tax === "1" && (
                        <span
                          className="px-3 py-1 bg-amber-100 text-amber-700 rounded-md text-sm"
                          data-testid="special-tax"
                        >
                          세금공제 {getCodeName(taxOptions, job.con_tax)}
                        </span>
                      )}
                    </div>
                  </div>
                </>
              )}

              <Separator />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label className="text-slate-500">결제방법</Label>
                </div>
                <div className="w-[75%]">
                  <span data-testid="job-detail-paymethod">
                    {getCodeName(payMethodOptions, job.paymethod || "")}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label className="text-slate-500">알림사항</Label>
                </div>
                <div className="w-[75%]">
                  <span data-testid="job-detail-memo">{job.memo || "-"}</span>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label className="text-slate-500">연락처</Label>
                </div>
                <div className="w-[75%]">
                  <span data-testid="job-detail-contact">
                    {job.contact || "-"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </UsrJobLayout>
  );
}
