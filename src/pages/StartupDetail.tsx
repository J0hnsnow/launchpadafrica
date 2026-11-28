import { useParams, Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlowCard, GradientButton, PageHeader, SectionTitle, SkeletonCard, StatTile } from "@/components/ui-brand";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  ExternalLink, 
  TrendingUp, 
  Users, 
  Calendar,
  Globe,
  Mail,
  Twitter,
  Linkedin,
  Github,
  Heart,
  Share2,
  DollarSign,
  UserPlus,
  MessageCircle,
  Star,
  Send,
  CheckCircle,
  AlertCircle,
  Clock,
  Target,
  Briefcase,
  GraduationCap,
  Handshake
} from "lucide-react";
import { useStartups } from "@/hooks/useStartups";
import { useState } from "react";

const StartupDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: startups, isLoading } = useStartups();
  const [isLiked, setIsLiked] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showSupportDialog, setShowSupportDialog] = useState(false);
  const [supportType, setSupportType] = useState('');
  const [supportData, setSupportData] = useState({
    name: '',
    email: '',
    message: '',
    experience: '',
    investmentAmount: '',
    availability: ''
  });
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleLike = async () => {
    setIsLiked(!isLiked);
    // Log activity
    try {
      await fetch('http://localhost:3001/api/user/1/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startup_id: parseInt(id || '0'),
          activity_type: isLiked ? 'unlike' : 'like',
          activity_data: { timestamp: new Date().toISOString() }
        })
      });
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const handleFavorite = async () => {
    setIsFavorited(!isFavorited);
    // Log activity
    try {
      await fetch('http://localhost:3001/api/user/1/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startup_id: parseInt(id || '0'),
          activity_type: isFavorited ? 'unfavorite' : 'favorite',
          activity_data: { timestamp: new Date().toISOString() }
        })
      });
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const handleShare = async () => {
    // Log activity
    try {
      await fetch('http://localhost:3001/api/user/1/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startup_id: parseInt(id || '0'),
          activity_type: 'share',
          activity_data: { timestamp: new Date().toISOString() }
        })
      });
    } catch (error) {
      console.error('Error logging activity:', error);
    }
    
    // Copy to clipboard
    navigator.clipboard.writeText(window.location.href);
  };

  const handleSupportClick = (type: string) => {
    setSupportType(type);
    setShowSupportDialog(true);
  };

  const handleSupportSubmit = async () => {
    setSubmissionStatus('submitting');
    try {
      await fetch('http://localhost:3001/api/user/1/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startup_id: parseInt(id || '0'),
          interaction_type: supportType,
          interaction_data: supportData
        })
      });
      
      setSubmissionStatus('success');
      setTimeout(() => {
        setShowSupportDialog(false);
        setSubmissionStatus('idle');
        setSupportData({
          name: '',
          email: '',
          message: '',
          experience: '',
          investmentAmount: '',
          availability: ''
        });
      }, 2000);
    } catch (error) {
      console.error('Error submitting interaction:', error);
      setSubmissionStatus('error');
    }
  };

  const getSupportIcon = (type: string) => {
    switch (type) {
      case 'investment':
        return <DollarSign className="w-5 h-5" />;
      case 'hiring':
        return <UserPlus className="w-5 h-5" />;
      case 'mentorship':
        return <GraduationCap className="w-5 h-5" />;
      case 'partnership':
        return <Handshake className="w-5 h-5" />;
      default:
        return <Target className="w-5 h-5" />;
    }
  };

  const getSupportTitle = (type: string) => {
    switch (type) {
      case 'investment':
        return 'Investment Opportunity';
      case 'hiring':
        return 'Join Our Team';
      case 'mentorship':
        return 'Seeking Mentorship';
      case 'partnership':
        return 'Strategic Partnership';
      default:
        return 'Support';
    }
  };

  const getSupportDescription = (type: string) => {
    switch (type) {
      case 'investment':
        return 'We are seeking Series A funding to scale our AI platform globally';
      case 'hiring':
        return 'Looking for talented developers and data scientists';
      case 'mentorship':
        return 'Need guidance on scaling and market expansion';
      case 'partnership':
        return 'Open to partnerships with enterprise clients';
      default:
        return 'Support this startup';
    }
  };
  
  if (isLoading) {
    return (
      <div className="brand-page brand-backdrop">
        <SkeletonCard label="Loading startup..." />
      </div>
    );
  }

  const startup = startups?.find(s => s.id === parseInt(id || "0"));

  if (!startup) {
    return (
      <div className="brand-page brand-backdrop">
        <GlowCard className="brand-empty">
          <PageHeader title="Startup not found" />
          <Button asChild variant="outline">
            <Link to="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </Button>
        </GlowCard>
      </div>
    );
  }

  return (
    <div className="brand-page brand-backdrop brand-stack">
      <div className="brand-toolbar">
        <Button asChild variant="ghost">
          <Link to="/"><ArrowLeft className="w-4 h-4" />Back to Startups</Link>
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Share2 className="w-4 h-4" />Share</Button>
          <Button variant="outline" size="sm"><Heart className="w-4 h-4" />Save</Button>
        </div>
      </div>

      <GlowCard>
        <div className="brand-toolbar mb-4">
          <span className="brand-icon font-semibold" aria-hidden="true">{startup.name.charAt(0)}</span>
          <Badge variant="outline" className={startup.category === "Web3" ? "border-accent text-accent" : "border-primary text-primary"}>
            {startup.category}
          </Badge>
        </div>
        <PageHeader title={startup.name} description={startup.description} />
        <div className="flex flex-wrap items-center gap-4 mt-5">
          <span className="brand-label flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Founded {new Date(startup.created_at).toLocaleDateString()}
          </span>
          <Badge variant="secondary">{startup.stage}</Badge>
        </div>
      </GlowCard>

      <div className="brand-columns">
        <div className="brand-stack">
          {/* Metrics */}
          <GlowCard as="section">
            <SectionTitle className="mb-4">Key Metrics</SectionTitle>
            <div className="brand-pairs">
              {startup.users && <StatTile icon={Users} label="Active Users" value={startup.users} />}
              {startup.growth && <StatTile icon={TrendingUp} label="Growth Rate" value={startup.growth} highlight />}
            </div>
          </GlowCard>

          {/* About Section */}
          <GlowCard as="section">
            <SectionTitle className="mb-4">About {startup.name}</SectionTitle>
            <p className="text-muted-foreground leading-relaxed">
              {startup.description} We're building the future of technology and looking for passionate individuals
              to join our mission. Our team is dedicated to creating innovative solutions that make a real
              difference in people's lives.
            </p>
          </GlowCard>

          {/* Team & Culture */}
          <GlowCard as="section">
            <SectionTitle className="mb-4">Team & Culture</SectionTitle>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="brand-icon text-sm font-semibold">
                  JD
                </div>
                <div>
                  <p className="font-semibold">John Doe</p>
                  <p className="text-sm text-muted-foreground">Founder & CEO</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="brand-icon text-sm font-semibold">
                  JS
                </div>
                <div>
                  <p className="font-semibold">Jane Smith</p>
                  <p className="text-sm text-muted-foreground">CTO</p>
                </div>
              </div>
            </div>
          </GlowCard>
        </div>

        {/* Sidebar */}
        <div className="brand-stack">
          {/* Support Options */}
          <GlowCard as="section">
            <SectionTitle className="mb-4">Ways to Support</SectionTitle>
            <div className="space-y-4">
              <Button
                className="brand-choice h-auto w-full justify-start gap-3 whitespace-normal py-3"
                variant="outline"
                onClick={() => handleSupportClick('investment')}
              >
                <DollarSign className="w-5 h-5" />
                <div className="text-left">
                  <p className="font-semibold">Invest</p>
                  <p className="text-xs text-muted-foreground">Support with funding</p>
                </div>
              </Button>

              <Button
                className="brand-choice h-auto w-full justify-start gap-3 whitespace-normal py-3"
                variant="outline"
                onClick={() => handleSupportClick('hiring')}
              >
                <UserPlus className="w-5 h-5" />
                <div className="text-left">
                  <p className="font-semibold">Join Team</p>
                  <p className="text-xs text-muted-foreground">Work with us</p>
                </div>
              </Button>

              <Button
                className="brand-choice h-auto w-full justify-start gap-3 whitespace-normal py-3"
                variant="outline"
                onClick={() => handleSupportClick('mentorship')}
              >
                <GraduationCap className="w-5 h-5" />
                <div className="text-left">
                  <p className="font-semibold">Mentor</p>
                  <p className="text-xs text-muted-foreground">Share expertise</p>
                </div>
              </Button>

              <Button
                className="brand-choice h-auto w-full justify-start gap-3 whitespace-normal py-3"
                variant="outline"
                onClick={() => handleSupportClick('partnership')}
              >
                <Handshake className="w-5 h-5" />
                <div className="text-left">
                  <p className="font-semibold">Partner</p>
                  <p className="text-xs text-muted-foreground">Strategic partnership</p>
                </div>
              </Button>
            </div>
          </GlowCard>

          {/* Contact & Links */}
          <GlowCard as="section">
            <SectionTitle className="mb-4">Get in Touch</SectionTitle>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Globe className="w-4 h-4" />
                Visit Website
                <ExternalLink className="w-4 h-4 ml-auto" />
              </Button>

              <Button variant="outline" className="w-full justify-start gap-3">
                <Mail className="w-4 h-4" />
                Contact Team
              </Button>

              <Button variant="outline" className="w-full justify-start gap-3">
                <Twitter className="w-4 h-4" />
                Follow on Twitter
              </Button>

              <Button variant="outline" className="w-full justify-start gap-3">
                <Linkedin className="w-4 h-4" />
                Connect on LinkedIn
              </Button>

              <Button variant="outline" className="w-full justify-start gap-3">
                <Github className="w-4 h-4" />
                View on GitHub
              </Button>
            </div>
          </GlowCard>

          {/* Quick Actions */}
          <GlowCard as="section">
            <SectionTitle className="mb-4">Quick Actions</SectionTitle>
            <div className="space-y-3">
              <Button
                className="w-full"
                onClick={handleFavorite}
                variant={isFavorited ? "default" : "outline"}
              >
                <Star className="w-4 h-4 mr-2" />
                {isFavorited ? 'Remove from Favorites' : 'Add to Favorites'}
              </Button>

              <Button
                variant="outline"
                className="w-full"
                onClick={handleShare}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share Startup
              </Button>

              <Button
                variant="outline"
                className="w-full"
                onClick={handleLike}
              >
                <Heart className={`w-4 h-4 mr-2 ${isLiked ? 'fill-current brand-highlight' : ''}`} />
                {isLiked ? 'Liked' : 'Like'}
              </Button>
            </div>
          </GlowCard>
        </div>
      </div>

      {/* Support Dialog */}
      <Dialog open={showSupportDialog} onOpenChange={setShowSupportDialog}>
        <DialogContent className="brand-dialog brand-glass brand-glow">
          <DialogHeader>
            <DialogTitle className="brand-section-title">
              {getSupportIcon(supportType)}
              {getSupportTitle(supportType)}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {getSupportDescription(supportType)}
            </p>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={supportData.name}
                  onChange={(e) => setSupportData({...supportData, name: e.target.value})}
                  placeholder="Your full name"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={supportData.email}
                  onChange={(e) => setSupportData({...supportData, email: e.target.value})}
                  placeholder="your@email.com"
                />
              </div>

              {supportType === 'investment' && (
                <div>
                  <Label htmlFor="amount">Investment Amount</Label>
                  <Input
                    id="amount"
                    value={supportData.investmentAmount}
                    onChange={(e) => setSupportData({...supportData, investmentAmount: e.target.value})}
                    placeholder="e.g., $50,000"
                  />
                </div>
              )}

              {supportType === 'hiring' && (
                <div>
                  <Label htmlFor="experience">Experience</Label>
                  <Textarea
                    id="experience"
                    value={supportData.experience}
                    onChange={(e) => setSupportData({...supportData, experience: e.target.value})}
                    placeholder="Tell us about your relevant experience"
                  />
                </div>
              )}

              {supportType === 'mentorship' && (
                <div>
                  <Label htmlFor="availability">Availability</Label>
                  <Input
                    id="availability"
                    value={supportData.availability}
                    onChange={(e) => setSupportData({...supportData, availability: e.target.value})}
                    placeholder="e.g., 2 hours per week"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  value={supportData.message}
                  onChange={(e) => setSupportData({...supportData, message: e.target.value})}
                  placeholder="Tell us more about your interest..."
                  rows={3}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <GradientButton
                onClick={handleSupportSubmit}
                disabled={submissionStatus === 'submitting'}
                className="flex-1"
              >
                {submissionStatus === 'submitting' ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : submissionStatus === 'success' ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Submitted!
                  </>
                ) : submissionStatus === 'error' ? (
                  <>
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Error
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit
                  </>
                )}
              </GradientButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StartupDetail;
