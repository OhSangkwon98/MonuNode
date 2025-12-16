import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, MapPin, Check } from 'lucide-react';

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

const DEFAULT_CENTER = { lat: 37.5665, lng: 126.9780 };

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
  const [selectedAddress, setSelectedAddress] = useState('');
  const [selectedCoords, setSelectedCoords] = useState<{lat: string, lng: string} | null>(null);
  const [mapReady, setMapReady] = useState(false);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const initializeMap = useCallback(() => {
    if (!mapRef.current) return;
    
    const naver = (window as any).naver;
    if (!naver || !naver.maps) return;

    const center = new naver.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng);
    
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new naver.maps.Map(mapRef.current, {
        center: center,
        zoom: 14,
        zoomControl: true,
        zoomControlOptions: {
          position: naver.maps.Position.TOP_RIGHT
        }
      });

      naver.maps.Event.addListener(mapInstanceRef.current, 'click', (e: any) => {
        const lat = e.coord.lat();
        const lng = e.coord.lng();
        handleMapClick(lat, lng);
      });

      setMapReady(true);
    }
  }, []);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    const naver = (window as any).naver;
    if (!naver || !naver.maps) return;

    const position = new naver.maps.LatLng(lat, lng);

    if (markerRef.current) {
      markerRef.current.setPosition(position);
    } else {
      markerRef.current = new naver.maps.Marker({
        position: position,
        map: mapInstanceRef.current,
        draggable: true
      });

      naver.maps.Event.addListener(markerRef.current, 'dragend', (e: any) => {
        const newLat = markerRef.current.getPosition().lat();
        const newLng = markerRef.current.getPosition().lng();
        reverseGeocode(newLat, newLng);
      });
    }

    reverseGeocode(lat, lng);
  }, []);

  const reverseGeocode = useCallback((lat: number, lng: number) => {
    const naver = (window as any).naver;
    if (!naver || !naver.maps || !naver.maps.Service) return;

    naver.maps.Service.reverseGeocode(
      {
        coords: new naver.maps.LatLng(lat, lng),
        orders: [
          naver.maps.Service.OrderType.ROAD_ADDR,
          naver.maps.Service.OrderType.ADDR
        ].join(',')
      },
      (status: any, response: any) => {
        if (status !== naver.maps.Service.Status.OK) {
          setSelectedAddress(`위치: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
          setSelectedCoords({ lat: lat.toString(), lng: lng.toString() });
          return;
        }

        const result = response.v2;
        let address = '';
        
        if (result.address && result.address.roadAddress) {
          address = result.address.roadAddress;
        } else if (result.address && result.address.jibunAddress) {
          address = result.address.jibunAddress;
        } else if (result.results && result.results.length > 0) {
          const firstResult = result.results[0];
          if (firstResult.region) {
            const r = firstResult.region;
            address = [r.area1?.name, r.area2?.name, r.area3?.name, r.area4?.name]
              .filter(Boolean)
              .join(' ');
            if (firstResult.land) {
              address += ' ' + (firstResult.land.name || firstResult.land.number1 || '');
            }
          }
        }

        if (!address) {
          address = `위치: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        }

        setSelectedAddress(address);
        setSelectedCoords({ lat: lat.toString(), lng: lng.toString() });
      }
    );
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        initializeMap();
      }, 100);
    }
  }, [isOpen, initializeMap]);

  useEffect(() => {
    if (!isOpen) {
      mapInstanceRef.current = null;
      markerRef.current = null;
      setMapReady(false);
      setSearchResults([]);
      setSelectedAddress('');
      setSelectedCoords(null);
      setError('');
    }
  }, [isOpen]);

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
            setError('검색 결과가 없습니다. 지도에서 직접 위치를 클릭하세요.');
            return;
          }

          const items = response.v2.addresses;
          if (!items || items.length === 0) {
            setError('검색 결과가 없습니다. 지도에서 직접 위치를 클릭하세요.');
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

          if (results.length > 0 && mapInstanceRef.current) {
            const firstResult = results[0];
            const position = new naver.maps.LatLng(
              parseFloat(firstResult.latitude),
              parseFloat(firstResult.longitude)
            );
            mapInstanceRef.current.setCenter(position);
            mapInstanceRef.current.setZoom(16);
          }
        }
      );
    } catch (err) {
      setIsSearching(false);
      setError('주소 검색 중 오류가 발생했습니다.');
      console.error(err);
    }
  };

  const handleSelectAddress = (result: SearchResult) => {
    const naver = (window as any).naver;
    if (naver && naver.maps && mapInstanceRef.current) {
      const position = new naver.maps.LatLng(
        parseFloat(result.latitude),
        parseFloat(result.longitude)
      );
      
      mapInstanceRef.current.setCenter(position);
      mapInstanceRef.current.setZoom(17);

      if (markerRef.current) {
        markerRef.current.setPosition(position);
      } else {
        markerRef.current = new naver.maps.Marker({
          position: position,
          map: mapInstanceRef.current,
          draggable: true
        });

        naver.maps.Event.addListener(markerRef.current, 'dragend', () => {
          const newLat = markerRef.current.getPosition().lat();
          const newLng = markerRef.current.getPosition().lng();
          reverseGeocode(newLat, newLng);
        });
      }
    }

    setSelectedAddress(result.address);
    setSelectedCoords({ lat: result.latitude, lng: result.longitude });
  };

  const handleConfirmSelection = () => {
    if (selectedAddress && selectedCoords) {
      onChange(selectedAddress, selectedCoords.lat, selectedCoords.lng);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>주소 검색</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 flex-1 overflow-hidden flex flex-col">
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
              {isSearching ? '검색중...' : '주소 검색'}
            </Button>
          </div>

          {error && (
            <div className="text-amber-600 text-sm bg-amber-50 p-2 rounded">{error}</div>
          )}

          <div className="text-sm text-slate-500">
            검색 결과가 없으면 지도에서 직접 클릭하여 위치를 선택하세요.
          </div>

          {searchResults.length > 0 && (
            <div className="overflow-y-auto max-h-32 border rounded-md">
              {searchResults.map((result, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-slate-100 cursor-pointer border-b last:border-b-0 text-sm"
                  onClick={() => handleSelectAddress(result)}
                  data-testid={`address-result-${index}`}
                >
                  <div className="flex items-start gap-2">
                    <MapPin size={14} className="mt-0.5 text-slate-400 flex-shrink-0" />
                    <div>
                      {result.roadAddress && (
                        <div className="font-medium">{result.roadAddress}</div>
                      )}
                      {result.jibunAddress && result.jibunAddress !== result.roadAddress && (
                        <div className="text-xs text-slate-500">{result.jibunAddress}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div 
            ref={mapRef} 
            className="h-64 border rounded-md flex-shrink-0"
            data-testid="address-search-map"
          />

          {selectedAddress && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-blue-800">선택된 주소</div>
                  <div className="text-sm text-blue-700">{selectedAddress}</div>
                </div>
                <Button
                  type="button"
                  onClick={handleConfirmSelection}
                  className="bg-blue-600 hover:bg-blue-700"
                  data-testid="button-confirm-address"
                >
                  <Check size={16} className="mr-1" />
                  선택
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
