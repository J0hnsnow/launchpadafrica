import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { GlowCard, GradientButton, PageHeader } from "@/components/ui-brand";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="brand-page grid min-h-[60vh] max-w-3xl items-center">
      <GlowCard className="brand-auth-layout">
        <div className="brand-auth-intro flex items-center justify-center">
          <PageHeader title="404" />
        </div>
        <div className="brand-auth-body flex flex-col items-start justify-center gap-5">
          <p className="brand-section-title">Oops! Page not found</p>
          <GradientButton asChild>
            <Link to="/"><ArrowLeft size={16} aria-hidden="true" />Return to Home</Link>
          </GradientButton>
        </div>
      </GlowCard>
    </div>
  );
};

export default NotFound;
