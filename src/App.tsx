import { lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";

import Landing from "@/pages/Landing";

// Keep product screens out of the public landing page’s initial download.
const Login = lazy(() => import("@/pages/Login"));
const Signup = lazy(() => import("@/pages/Signup"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const LaunchPad = lazy(() => import("@/pages/LaunchPad"));
const ProjectDetail = lazy(() => import("@/pages/ProjectDetail"));
const Hackathons = lazy(() => import("@/pages/Hackathons"));
const HackathonDetail = lazy(() => import("@/pages/HackathonDetail"));
const HackathonSubmit = lazy(() => import("@/pages/HackathonSubmit"));
const MyHackathon = lazy(() => import("@/pages/MyHackathon"));
const Profile = lazy(() => import("@/pages/Profile"));
const Community = lazy(() => import("@/pages/Community"));
const About = lazy(() => import("@/pages/About"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const InvestorExplore = lazy(() => import("@/pages/investor/InvestorExplore"));
const InvestorFund = lazy(() => import("@/pages/investor/InvestorFund"));
const MyInvestments = lazy(() => import("@/pages/investor/MyInvestments"));
const ProjectWallets = lazy(() => import("@/pages/investor/ProjectWallets"));
const StartupDetail = lazy(() => import("@/pages/StartupDetail"));
const StartupSubmission = lazy(() => import("@/pages/StartupSubmission"));
const HackathonManage = lazy(() => import("@/modules/hackathon/views/HackathonManage").then(module => ({ default: module.HackathonManage })));
const CreateHackathon = lazy(() => import("@/modules/hackathon/views/CreateHackathon").then(module => ({ default: module.CreateHackathon })));
const HackathonScoreboard = lazy(() => import("@/modules/hackathon/views/HackathonScoreboard").then(module => ({ default: module.HackathonScoreboard })));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/launchpad" element={<LaunchPad />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="/hackathons" element={<Hackathons />} />
            <Route path="/my-hackathon" element={<MyHackathon />} />
            <Route path="/hackathon/create" element={<CreateHackathon />} />
            <Route path="/hackathon/:id" element={<HackathonDetail />} />
            <Route path="/hackathon/:id/submit" element={<HackathonSubmit />} />
            <Route path="/hackathon/:id/manage" element={<HackathonManage />} />
            <Route path="/hackathon/:id/scoreboard" element={<HackathonScoreboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/community" element={<Community />} />
            <Route path="/about" element={<About />} />
            <Route path="/investor/explore" element={<InvestorExplore />} />
            <Route path="/investor/fund" element={<InvestorFund />} />
            <Route path="/investor/my-investments" element={<MyInvestments />} />
            <Route path="/investor/wallets" element={<ProjectWallets />} />
            {/* Backend: submit startup, view startup by id */}
            <Route path="/submit" element={<StartupSubmission />} />
            <Route path="/startup/:id" element={<StartupDetail />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
