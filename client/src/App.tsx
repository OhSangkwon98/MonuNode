import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "@/lib/auth";
import { useEffect } from "react";

// Pages
import AdmLogin from "@/pages/auth/adm-login";
import UsrLogin from "@/pages/auth/usr-login";
import AdmDashboard from "@/pages/adm/dashboard";
import AdmLinkCode from "@/pages/adm/link-code";
import AdmLinkMember from "@/pages/adm/link-member";
import AdmLinkMonu from "@/pages/adm/link-monu";
import AdmLinkBranch from "@/pages/adm/link-branch";
import JobDetail from "@/pages/adm/job-detail";
import UsrDashboard from "@/pages/usr/dashboard";
import PreviewPage from "@/pages/preview";

function Router() {
  const [location, setLocation] = useLocation();

  useEffect(() => {
    // Redirect root to user login by default for this mockup
    if (location === '/') {
      setLocation('/usr/login');
    }
  }, [location, setLocation]);

  return (
    <Switch>
      <Route path="/preview" component={PreviewPage} />
      
      <Route path="/adm/login" component={AdmLogin} />
      <Route path="/usr/login" component={UsrLogin} />
      
      <Route path="/adm/dashboard" component={AdmDashboard} />
      <Route path="/adm/link-code" component={AdmLinkCode} />
      <Route path="/adm/link-member" component={AdmLinkMember} />
      <Route path="/adm/link-monu" component={AdmLinkMonu} />
      <Route path="/adm/link-branch" component={AdmLinkBranch} />
      <Route path="/adm/job-detail/:idx" component={({ idx }: { idx: string }) => <JobDetail idx={idx} />} />
      <Route path="/usr/dashboard" component={UsrDashboard} />
      
      <Route path="/" component={() => null} /> {/* Handled by useEffect */}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
