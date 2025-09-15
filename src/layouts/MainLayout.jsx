import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function MainLayout(){
  const { pathname } = useLocation();
  const hideFooter = ['/itinerary-builder','/planned-itineraries'].includes(pathname);
  
  return (
    <div className="App" style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      <Header/>
      <main style={{ flex:1 }}>
        <Outlet/>
      </main>
      {!hideFooter && <Footer/>}
    </div>
  );
}
