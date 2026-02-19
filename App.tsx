
import React, { useState } from 'react';
import { FormInput } from './components/FormInput';
import { SectionCard } from './components/SectionCard';
import { ImageLibrary } from './components/ImageLibrary';
import { BrochureFormData, Step } from './types';
import { generateBrochureBlueprint, generateDesignSpec, analyzeWebsite } from './services/geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<Step>(Step.FORM);
  const [loadingMessage, setLoadingMessage] = useState("Analyzing market positioning...");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState("");
  const [designResult, setDesignResult] = useState("");
  const [formData, setFormData] = useState<BrochureFormData>({
    businessName: '',
    industry: '',
    websiteUrl: '',
    socialLinks: '',
    primaryObjective: 'Awareness',
    targetAudience: '',
    uvp: '',
    keyBenefits: '',
    competitiveAdvantages: '',
    productCatalog: '',
    testimonials: '',
    cta: '',
    language: 'English (US)',
    brandTone: 'Corporate',
    formatType: 'Digital (PDF)',
    brandColors: '',
    typography: '',
    logoDescription: '',
    imagePreference: '',
    contactInfo: '',
    images: []
  });

  const updateField = (field: keyof BrochureFormData) => (val: any) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleAddImage = (base64: string) => {
    setFormData(prev => ({ ...prev, images: [...prev.images, base64] }));
  };

  const handleDeleteImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleAnalyzeUrl = async () => {
    const url = formData.websiteUrl.trim();
    if (!url) {
      alert("Please enter a website URL.");
      return;
    }

    const processedUrl = url.startsWith('http') ? url : `https://${url}`;
    if (!isValidUrl(processedUrl)) {
      alert("Please enter a valid URL (e.g., https://example.com).");
      return;
    }

    setIsAnalyzing(true);
    try {
      const extractedData = await analyzeWebsite(processedUrl);
      setFormData(prev => {
        const newImages = extractedData.images || [];
        const combinedImages = Array.from(new Set([...prev.images, ...newImages]));
        
        return {
          ...prev,
          ...extractedData,
          images: combinedImages,
          websiteUrl: processedUrl
        };
      });
    } catch (error: any) {
      console.error("Analysis error details:", error);
      alert("Intelligence extraction encountered a technical limit (Internal AI Studio error). This usually happens with complex sites. Don't worry—your inputs are safe. Please fill in the remaining details manually.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep(Step.GENERATING);
    
    const messages = [
      "Analyzing target audience personas...",
      "Drafting persuasive headlines...",
      "Structuring content layout...",
      "Aligning with brand tone...",
      "Optimizing call-to-action flow...",
      "Finalizing visual direction..."
    ];

    let msgIndex = 0;
    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % messages.length;
      setLoadingMessage(messages[msgIndex]);
    }, 2000);

    try {
      const output = await generateBrochureBlueprint(formData);
      setResult(output);
      setStep(Step.RESULT);
    } catch (error) {
      alert("Blueprint generation failed. Please try simplifying your inputs.");
      setStep(Step.FORM);
    } finally {
      clearInterval(interval);
    }
  };

  const handleGenerateDesignSpec = async () => {
    setStep(Step.GENERATING);
    setLoadingMessage("Architecting visual design system...");
    
    try {
      const output = await generateDesignSpec(formData);
      setDesignResult(output);
      setStep(Step.DESIGN_VISION);
    } catch (error) {
      alert("Design vision generation failed.");
      setStep(Step.RESULT);
    }
  };

  const renderMarkdown = (content: string) => {
    return content.split('\n').map((line, i) => {
      if (line.startsWith('# ')) return <h1 key={i} className="text-3xl font-bold text-primary mt-8 mb-4">{line.replace('# ', '')}</h1>;
      if (line.startsWith('## ')) return <h2 key={i} className="text-2xl font-semibold text-slate-100 mt-6 mb-3 border-b border-slate-800 pb-2">{line.replace('## ', '')}</h2>;
      if (line.startsWith('### ')) return <h3 key={i} className="text-xl font-medium text-blue-400 mt-4 mb-2">{line.replace('### ', '')}</h3>;
      if (line.startsWith('- ')) return <li key={i} className="ml-4 text-slate-300 mb-1">{line.replace('- ', '')}</li>;
      if (line.trim() === '') return <br key={i} />;
      return <p key={i} className="text-slate-300 leading-relaxed mb-4">{line}</p>;
    });
  };

  if (step === Step.GENERATING) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <div className="relative mb-8 h-20 w-20">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20"></div>
          <div className="absolute inset-0 flex items-center justify-center">
             <span className="material-symbols-outlined text-5xl text-primary animate-pulse">auto_awesome</span>
          </div>
        </div>
        <h2 className="mb-2 text-2xl font-bold text-slate-100">Generating Your Blueprint</h2>
        <p className="text-slate-400 animate-pulse">{loadingMessage}</p>
      </div>
    );
  }

  if (step === Step.RESULT || step === Step.DESIGN_VISION) {
    const isDesign = step === Step.DESIGN_VISION;
    const content = isDesign ? designResult : result;

    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <header className="mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-3xl">
              {isDesign ? 'palette' : 'task_alt'}
            </span>
            <h1 className="text-2xl font-bold tracking-tight">
              {isDesign ? 'Visual Design Specification' : 'Strategy Blueprint Complete'}
            </h1>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setStep(Step.FORM)}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-700 transition-colors"
            >
              Edit Inputs
            </button>
            {isDesign && (
               <button 
               onClick={() => setStep(Step.RESULT)}
               className="rounded-lg border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20 transition-colors"
             >
               Back to Copy
             </button>
            )}
          </div>
        </header>

        <div className="prose prose-invert max-w-none rounded-2xl border border-slate-800 bg-slate-900/50 p-8 shadow-xl">
          <div className="space-y-2">
            {renderMarkdown(content)}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
           <button 
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary py-4 font-bold text-white shadow-lg hover:bg-blue-600 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined">download</span>
            Save as PDF
          </button>
          
          {!isDesign && (
            <button 
              onClick={handleGenerateDesignSpec}
              className="flex items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-900/20 py-4 font-bold text-blue-400 hover:bg-blue-900/40 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined">brush</span>
              Generate Design Vision
            </button>
          )}

          <button 
            onClick={() => {
              navigator.clipboard.writeText(content);
              alert("Content copied to clipboard!");
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-4 font-bold text-slate-100 hover:bg-slate-700 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined">content_copy</span>
            Copy Content
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-3xl">hub</span>
            <h1 className="text-xl font-bold tracking-tight">Brochure Intelligence</h1>
          </div>
          <button className="rounded-full p-2 hover:bg-slate-800 transition-colors">
            <span className="material-symbols-outlined text-slate-400">help_outline</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-10">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-primary">Marketing Analysis Stage</span>
            <span className="text-sm font-medium text-slate-500">Form Active</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-3/5 rounded-full bg-primary transition-all duration-500"></div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <SectionCard title="Core Business Identity" icon="business_center">
            <div className="md:col-span-2 relative group">
              <FormInput 
                label="Website URL" 
                type="url" 
                placeholder="https://yourwebsite.com" 
                value={formData.websiteUrl}
                onChange={updateField('websiteUrl')}
              />
              <button
                type="button"
                onClick={handleAnalyzeUrl}
                disabled={isAnalyzing}
                className={`absolute right-2 bottom-2 flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-all shadow-lg ${
                  isAnalyzing 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-primary text-white hover:bg-blue-600 active:scale-95'
                }`}
              >
                <span className={`material-symbols-outlined text-sm ${isAnalyzing ? 'animate-spin' : ''}`}>
                  {isAnalyzing ? 'progress_activity' : 'magic_button'}
                </span>
                {isAnalyzing ? 'Extracting DNA...' : 'Extract DNA'}
              </button>
            </div>

            <FormInput 
              label="Business Name" 
              className="md:col-span-1" 
              placeholder="e.g. TechInnovators Inc." 
              value={formData.businessName}
              onChange={updateField('businessName')}
            />
            <FormInput 
              label="Industry" 
              placeholder="e.g. SaaS, Healthcare" 
              value={formData.industry}
              onChange={updateField('industry')}
            />
            
            <FormInput 
              label="Social Media Links" 
              type="textarea" 
              className="md:col-span-2" 
              placeholder="LinkedIn, Twitter, Instagram profiles..." 
              rows={2}
              value={formData.socialLinks}
              onChange={updateField('socialLinks')}
            />
          </SectionCard>

          <SectionCard title="Asset Library" icon="photo_library">
            <div className="md:col-span-2">
              <ImageLibrary 
                images={formData.images} 
                onAdd={handleAddImage} 
                onDelete={handleDeleteImage} 
              />
            </div>
          </SectionCard>

          <SectionCard title="Marketing Strategy" icon="insights" accent>
            <FormInput 
              label="Primary Objective" 
              type="select" 
              options={['Awareness', 'Lead Gen', 'Product Launch', 'Event', 'Sales']} 
              value={formData.primaryObjective}
              onChange={updateField('primaryObjective')}
            />
            <FormInput 
              label="Target Audience" 
              placeholder="Describe your ideal customer persona" 
              value={formData.targetAudience}
              onChange={updateField('targetAudience')}
            />
            <FormInput 
              label="Unique Value Proposition (UVP)" 
              type="textarea" 
              className="md:col-span-2" 
              placeholder="What makes you stand out?" 
              value={formData.uvp}
              onChange={updateField('uvp')}
            />
            <FormInput 
              label="Key Benefits" 
              type="textarea" 
              placeholder="Top 3 benefits to the user" 
              value={formData.keyBenefits}
              onChange={updateField('keyBenefits')}
            />
            <FormInput 
              label="Competitive Advantages" 
              type="textarea" 
              placeholder="Why choose you over others?" 
              value={formData.competitiveAdvantages}
              onChange={updateField('competitiveAdvantages')}
            />
          </SectionCard>

          <SectionCard title="Content & Social Proof" icon="verified">
            <FormInput 
              label="Products/Services Catalog" 
              type="textarea" 
              className="md:col-span-2" 
              placeholder="List the main offerings to highlight" 
              value={formData.productCatalog}
              onChange={updateField('productCatalog')}
            />
            <FormInput 
              label="Testimonials / Proof Points" 
              type="textarea" 
              className="md:col-span-2" 
              placeholder="Client quotes or data-driven results" 
              value={formData.testimonials}
              onChange={updateField('testimonials')}
            />
            <FormInput 
              label="Call To Action (CTA)" 
              placeholder="e.g. Book a Free Demo" 
              value={formData.cta}
              onChange={updateField('cta')}
            />
            <FormInput 
              label="Language" 
              placeholder="English (US), etc." 
              value={formData.language}
              onChange={updateField('language')}
            />
          </SectionCard>

          <SectionCard title="Visual Branding & Format" icon="palette">
            <FormInput 
              label="Brand Tone" 
              type="select" 
              options={['Corporate', 'Modern', 'Friendly', 'Luxury', 'Bold', 'Playful', 'Formal']} 
              value={formData.brandTone}
              onChange={updateField('brandTone')}
            />
            <FormInput 
              label="Format Type" 
              type="select" 
              options={['Digital (PDF)', 'Tri-fold', 'Bi-fold', 'Multi-page Booklet']} 
              value={formData.formatType}
              onChange={updateField('formatType')}
            />
            <FormInput 
              label="Brand Colors" 
              placeholder="Hex codes or general palette" 
              value={formData.brandColors}
              onChange={updateField('brandColors')}
            />
            <FormInput 
              label="Typography Preference" 
              placeholder="Serif, Sans-Serif, Custom fonts" 
              value={formData.typography}
              onChange={updateField('typography')}
            />
            <FormInput 
              label="Logo Description" 
              type="textarea" 
              className="md:col-span-2" 
              placeholder="Describe your logo or upload link..." 
              rows={2}
              value={formData.logoDescription}
              onChange={updateField('logoDescription')}
            />
            <FormInput 
              label="Image Preference" 
              className="md:col-span-2" 
              placeholder="Abstract, People-focused, Minimalist, etc." 
              value={formData.imagePreference}
              onChange={updateField('imagePreference')}
            />
          </SectionCard>

          <SectionCard title="Contact Details" icon="contact_mail">
            <FormInput 
              label="Public Contact Information" 
              type="textarea" 
              className="md:col-span-2" 
              placeholder="Address, Phone Number, Support Email to be printed on brochure" 
              value={formData.contactInfo}
              onChange={updateField('contactInfo')}
            />
          </SectionCard>

          <div className="pt-6">
            <button 
              type="submit" 
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-5 text-lg font-bold text-white shadow-lg shadow-primary/30 hover:bg-blue-600 focus:outline-none focus:ring-4 focus:ring-primary/50 transition-all active:scale-[0.98]"
            >
              <span className="material-symbols-outlined">auto_awesome</span>
              Generate Brochure Blueprint
            </button>
            <p className="mt-4 text-center text-sm text-slate-500">
              AI-driven marketing logic will analyze your inputs to create a structured copy blueprint.
            </p>
          </div>
        </form>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-800 bg-background/95 backdrop-blur-md px-4 pb-4 pt-2 md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around">
          <div className="flex flex-col items-center gap-1 text-primary">
            <span className="material-symbols-outlined">edit_note</span>
            <span className="text-[10px] font-medium">Draft</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-slate-500">
            <span className="material-symbols-outlined">history</span>
            <span className="text-[10px] font-medium">History</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-slate-500">
            <span className="material-symbols-outlined">folder_shared</span>
            <span className="text-[10px] font-medium">Assets</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-slate-500">
            <span className="material-symbols-outlined">settings</span>
            <span className="text-[10px] font-medium">Settings</span>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default App;
