import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AuthProvider from './contexts/AuthContext.jsx';
import PlannerProvider from './contexts/PlannerContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import MainLayout from './layouts/MainLayout.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Profile from './pages/Profile.jsx';
import PlacesList from './pages/PlacesList.jsx';
import PlaceDetail from './pages/PlaceDetail.jsx';
import ItineraryBuilder from './pages/ItineraryBuilder.jsx';
import ItineraryDetail from './pages/ItineraryDetail.jsx';
import PlannedItineraries from './pages/PlannedItineraries.jsx';
import Feed from './pages/Feed.jsx';
import PostCreate from './pages/PostCreate.jsx';
import PrivacyPolicy from './pages/PrivacyPolicy.jsx';
import TermsOfService from './pages/TermsOfService.jsx';

export default function App(){
  return (
    <AuthProvider>
      <PlannerProvider>
        <Router>
          <Routes>
            <Route element={<MainLayout/>}>
              <Route index element={<Home/>}/>
              <Route path="/login" element={<Login/>}/>
              <Route path="/register" element={<Register/>}/>
              <Route path="/forgot" element={<ForgotPassword/>}/>
              <Route path="/reset" element={<ResetPassword/>}/>
              <Route path="/profile" element={<ProtectedRoute><Profile/></ProtectedRoute>}/>

              <Route path="/places-list" element={<PlacesList/>}/>
              <Route path="/places/:id" element={<PlaceDetail/>}/>

              <Route path="/itinerary-builder" element={<ProtectedRoute><ItineraryBuilder/></ProtectedRoute>}/>
              <Route path="/itinerary/:id" element={<ProtectedRoute><ItineraryDetail/></ProtectedRoute>}/>
              <Route path="/planned-itineraries" element={<ProtectedRoute><PlannedItineraries/></ProtectedRoute>}/>

              <Route path="/feed" element={<ProtectedRoute><Feed/></ProtectedRoute>}/>
              <Route path="/posts/new" element={<ProtectedRoute><PostCreate/></ProtectedRoute>}/>

              <Route path="/privacy" element={<PrivacyPolicy/>}/>
              <Route path="/terms" element={<TermsOfService/>}/>
            </Route>
          </Routes>
        </Router>
      </PlannerProvider>
    </AuthProvider>
  );
}
