import { useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import FeatureCards from '../components/FeatureCards';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="bg-surface-container-lowest text-on-surface min-h-screen">
      {/* TopAppBar — matches Stitch exactly */}
      <header className="fixed top-0 w-full z-50 flex items-center justify-between px-4 h-14 bg-surface border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">terminal</span>
          <span className="text-label-caps tracking-widest text-on-surface">TECH_COHORT</span>
        </div>
        <button
          onClick={() => navigate('/select')}
          className="bg-primary-container text-on-primary text-body-md px-4 py-2 rounded-lg font-bold hover:bg-surface-tint active:scale-95 duration-150 transition-colors cursor-pointer"
        >
          Start Interview
        </button>
      </header>

      {/* Main Content Canvas */}
      <main className="w-full max-w-4xl mx-auto px-4 py-6 min-h-screen flex flex-col gap-6 pt-14">
        <Hero />
        <FeatureCards />
      </main>

      {/* Footer */}
      <footer className="flex flex-col items-center gap-4 p-6 w-full bg-surface-gray border-t border-border-subtle">
        <div className="flex gap-4">
          <a className="text-label-code text-on-surface-variant hover:text-on-surface opacity-80 hover:opacity-100 transition-opacity" href="#">Documentation</a>
          <a className="text-label-code text-on-surface-variant hover:text-on-surface opacity-80 hover:opacity-100 transition-opacity" href="#">Privacy</a>
          <a className="text-label-code text-on-surface-variant hover:text-on-surface opacity-80 hover:opacity-100 transition-opacity" href="#">Support</a>
        </div>
        <p className="text-label-caps text-on-surface-variant">© 2024 TECH_COHORT. UTILITARIAN_SYSTEM_V1</p>
      </footer>
    </div>
  );
}
