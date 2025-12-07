import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Member } from '@shared/schema';

interface AuthContextType {
  user: Member | null;
  login: (user: Member) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Member | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Check local storage on mount
    const storedUser = localStorage.getItem('mock_auth_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('mock_auth_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (userData: Member) => {
    setUser(userData);
    localStorage.setItem('mock_auth_user', JSON.stringify(userData));
  };

  const logout = () => {
    const userType = user?.mb_type;
    setUser(null);
    localStorage.removeItem('mock_auth_user');
    
    // Redirect to appropriate login page based on user type
    if (userType === 'A' || userType === 'J') {
      setLocation('/adm/login');
    } else if (userType === 'U' || userType === 'H') {
      setLocation('/usr/login');
    } else {
      setLocation('/');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
