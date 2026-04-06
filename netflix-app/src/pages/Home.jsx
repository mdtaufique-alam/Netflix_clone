import { useLocation } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import ContentRow from '../components/ContentRow';
import { useAppContext } from '../context/app-context';

export default function Home() {
  const location = useLocation();
  const { contentVersion } = useAppContext();
  const searchParams = new URLSearchParams(location.search);
  const category = searchParams.get('category');

  return (
    <div className="fade-in">
      {!category && <HeroSection key={`hero-${contentVersion}`} />}
      <ContentRow key={`${category || 'all'}-${contentVersion}`} category={category} />
    </div>
  );
}
