import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, MapPin } from 'lucide-react';

interface NaverAddressSearchProps {
  value: string;
  onChange: (address: string, latitude?: string, longitude?: string) => void;
  placeholder?: string;
  disabled?: boolean;
  'data-testid'?: string;
}

interface SearchResult {
  address: string;
  roadAddress: string;
  jibunAddress: string;
  latitude: string;
  longitude: string;
}

export function NaverAddressSearch({ 
  value, 
  onChange, 
  placeholder = '주소 검색',
  disabled = false,
  'data-testid': testId
}: NaverAddressSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('검색어를 입력하세요.');
      return;
    }

    setIsSearching(true);
    setError('');
    setSearchResults([]);

    try {
      const naver = (window as any).naver;
      if (!naver || !naver.maps || !naver.maps.Service) {
        setError('네이버 지도 서비스를 사용할 수 없습니다.');
        setIsSearching(false);
        return;
      }

      naver.maps.Service.geocode(
        { query: searchQuery },
        (status: any, response: any) => {
          setIsSearching(false);
          
          if (status !== naver.maps.Service.Status.OK) {
            setError('검색 결과가 없습니다.');
            return;
          }

          const items = response.v2.addresses;
          if (!items || items.length === 0) {
            setError('검색 결과가 없습니다.');
            return;
          }

          const results: SearchResult[] = items.map((item: any) => ({
            address: item.roadAddress || item.jibunAddress,
            roadAddress: item.roadAddress || '',
            jibunAddress: item.jibunAddress || '',
            latitude: item.y,
            longitude: item.x
          }));

          setSearchResults(results);
        }
      );
    } catch (err) {
      setIsSearching(false);
      setError('주소 검색 중 오류가 발생했습니다.');
      console.error(err);
    }
  };

  const handleSelectAddress = (result: SearchResult) => {
    onChange(result.address, result.latitude, result.longitude);
    setIsOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  useEffect(() => {
    if (isOpen && searchResults.length > 0 && mapRef.current) {
      const naver = (window as any).naver;
      if (naver && naver.maps) {
        const firstResult = searchResults[0];
        const position = new naver.maps.LatLng(
          parseFloat(firstResult.latitude),
          parseFloat(firstResult.longitude)
        );

        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new naver.maps.Map(mapRef.current, {
            center: position,
            zoom: 16
          });
        } else {
          mapInstanceRef.current.setCenter(position);
        }

        if (markerRef.current) {
          markerRef.current.setMap(null);
        }

        markerRef.current = new naver.maps.Marker({
          position: position,
          map: mapInstanceRef.current
        });
      }
    }
  }, [isOpen, searchResults]);

  useEffect(() => {
    if (!isOpen) {
      mapInstanceRef.current = null;
      markerRef.current = null;
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="flex gap-2">
          <Input
            value={value}
            readOnly
            placeholder={placeholder}
            disabled={disabled}
            className="cursor-pointer"
            onClick={() => !disabled && setIsOpen(true)}
            data-testid={testId}
          />
          <Button 
            type="button" 
            variant="outline" 
            size="icon"
            disabled={disabled}
            onClick={() => !disabled && setIsOpen(true)}
            data-testid={`${testId}-button`}
          >
            <Search size={16} />
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>주소 검색</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          <div className="flex gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="도로명, 건물명, 지번 입력"
              data-testid="input-address-search"
            />
            <Button 
              type="button" 
              onClick={handleSearch}
              disabled={isSearching}
              data-testid="button-address-search"
            >
              {isSearching ? '검색중...' : '검색'}
            </Button>
          </div>

          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}

          {searchResults.length > 0 && (
            <div className="flex-1 overflow-hidden flex flex-col min-h-0">
              <div className="overflow-y-auto max-h-48 border rounded-md">
                {searchResults.map((result, index) => (
                  <div
                    key={index}
                    className="p-3 hover:bg-slate-100 cursor-pointer border-b last:border-b-0"
                    onClick={() => handleSelectAddress(result)}
                    data-testid={`address-result-${index}`}
                  >
                    <div className="flex items-start gap-2">
                      <MapPin size={16} className="mt-1 text-slate-400 flex-shrink-0" />
                      <div>
                        {result.roadAddress && (
                          <div className="text-sm font-medium">{result.roadAddress}</div>
                        )}
                        {result.jibunAddress && (
                          <div className="text-xs text-slate-500">{result.jibunAddress}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div 
                ref={mapRef} 
                className="h-48 mt-4 border rounded-md"
                data-testid="address-search-map"
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
