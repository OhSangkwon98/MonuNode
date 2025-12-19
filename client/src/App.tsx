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
import UsrRegister from "@/pages/auth/usr-register";
import FindId from "@/pages/auth/find-id";
import FindPassword from "@/pages/auth/find-password";
import AdmDashboard from "@/pages/adm/dashboard";
import AdmLinkCode from "@/pages/adm/link-code";
import AdmLinkMember from "@/pages/adm/link-member";
import AdmLinkMonu from "@/pages/adm/link-monu";
import AdmLinkBranch from "@/pages/adm/link-branch";
import AdmApplicantsList from "@/pages/adm/applicants-list";
import SettingsCode from "@/pages/adm/settings/code";
import SettingsMenu from "@/pages/adm/settings/menu";
import SettingsEnvironment from "@/pages/adm/settings/environment";
import SettingsPermissions from "@/pages/adm/settings/permissions";
import SettingsLogs from "@/pages/adm/settings/logs";
import UsrDashboard from "@/pages/usr/dashboard";
import UsrJobList from "@/pages/usr/joblist";
import UsrJobStaff from "@/pages/usr/job-staff";
import UsrJobStaffCreatePage from "@/pages/usr/job-staff-create";
import UsrJobMy from "@/pages/usr/job-my";
import UsrJobSeek from "@/pages/usr/job-seek";
import UsrJobDetail from "@/pages/usr/job-detail";
import UsrJobMyDetail from "@/pages/usr/job-my-detail";
import UsrJobSeekDetail from "@/pages/usr/job-seek-detail";
import UsrProfile from "@/pages/usr/profile";
import UsrNotifications from "@/pages/usr/notifications";
import PreviewPage from "@/pages/preview";
import SysAutoLogin from "@/pages/sys/auto-login";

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
      <Route path="/sys/auto-login" component={SysAutoLogin} />
      
      <Route path="/adm/login" component={AdmLogin} />
      <Route path="/usr/login" component={UsrLogin} />
      <Route path="/usr/register" component={UsrRegister} />
      <Route path="/find-id" component={FindId} />
      <Route path="/find-password" component={FindPassword} />
      
      <Route path="/adm/dashboard" component={AdmDashboard} />
      <Route path="/adm/link-code" component={AdmLinkCode} />
      <Route path="/adm/link-member" component={AdmLinkMember} />
      <Route path="/adm/link-monu" component={AdmLinkMonu} />
      <Route path="/adm/link-branch" component={AdmLinkBranch} />
      <Route path="/adm/applicants-list" component={AdmApplicantsList} />
      <Route path="/adm/settings/code" component={SettingsCode} />
      <Route path="/adm/settings/menu" component={SettingsMenu} />
      <Route path="/adm/settings/environment" component={SettingsEnvironment} />
      <Route path="/adm/settings/permissions" component={SettingsPermissions} />
      <Route path="/adm/settings/logs" component={SettingsLogs} />
      <Route path="/usr/dashboard" component={UsrDashboard} />
      <Route path="/usr/joblist" component={UsrJobList} />
      <Route path="/usr/job-staff" component={UsrJobStaff} />
      <Route path="/usr/job-staff-create" component={UsrJobStaffCreatePage} />
      <Route path="/usr/job-my" component={UsrJobMy} />
      <Route path="/usr/job-seek" component={UsrJobSeek} />
      <Route path="/usr/job-detail/:idx" component={UsrJobDetail} />
      <Route path="/usr/job-my-detail/:idx" component={UsrJobMyDetail} />
      <Route path="/usr/job-seek-detail/:idx" component={UsrJobSeekDetail} />
      <Route path="/usr/profile" component={UsrProfile} />
      <Route path="/usr/notifications" component={UsrNotifications} />
      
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
