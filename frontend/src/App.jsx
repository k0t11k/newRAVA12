import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthClient } from '@dfinity/auth-client';
import { Actor, HttpAgent } from '@dfinity/agent';
import { idlFactory } from '../declarations/backend/index.js'; // Оставляем этот импорт, но можем попробовать ../declarations/backend/backend.js
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import EventDetails from './components/EventDetails';
import Events from './components/Events';
import MyAccount from './components/MyAccount';
import Login from './components/Login';
import Register from './components/Register';
import Cart from './components/Cart';
import AboutUs from './components/AboutUs';
import PaymentMethods from './components/PaymentMethods';
import AuthModal from './components/AuthModal';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';

const App = () => {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authClient, setAuthClient] = useState(null);
  const [backend, setBackend] = useState(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const init = async () => {
      const client = await AuthClient.create();
      setAuthClient(client);
      if (await client.isAuthenticated()) {
        const identity = client.getIdentity();
        setUser({ principal: identity.getPrincipal().toString() });
      }

      const agent = new HttpAgent();
      if (process.env.DFX_NETWORK !== 'ic') {
        await agent.fetchRootKey();
      }
      const backendActor = Actor.createActor(idlFactory, {
        agent,
        canisterId: process.env.CANISTER_ID_BACKEND || 'i7oig-rqaaa-aaaad-aanwa-cai',
      });
      setBackend(backendActor);

      try {
        const eventsList = await backendActor.get_events();
        setEvents(eventsList);
      } catch (error) {
        console.error('Failed to fetch events:', error);
      }
    };
    init();
  }, []);

  const handleLogin = async () => {
    if (!authClient) return;
    await authClient.login({
      identityProvider: 'https://identity.ic0.app/#authorize',
      onSuccess: () => {
        const identity = authClient.getIdentity();
        setUser({ principal: identity.getPrincipal().toString() });
      },
    });
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar user={user} setUser={setUser} cart={cart} tickets={tickets} />
        <main className="flex-grow">
          <Routes>
            <Route
              path="/"
              element={
                <Hero
                  events={events}
                  user={user}
                  setCart={setCart}
                  setShowAuthModal={setShowAuthModal}
                  setTickets={setTickets}
                  backend={backend}
                />
              }
            />
            <Route
              path="/events"
              element={
                <Events
                  events={events}
                  cart={cart}
                  setCart={setCart}
                  user={user}
                  setShowAuthModal={setShowAuthModal}
                  setTickets={setTickets}
                  backend={backend}
                />
              }
            />
            <Route
              path="/event/:id"
              element={
                <EventDetails
                  events={events}
                  user={user}
                  setCart={setCart}
                  setShowAuthModal={setShowAuthModal}
                  setTickets={setTickets}
                  backend={backend}
                />
              }
            />
            <Route path="/account" element={<MyAccount user={user} tickets={tickets} backend={backend} />} />
            <Route path="/login" element={<Login setUser={setUser} authClient={authClient} handleLogin={handleLogin} />} />
            <Route path="/register" element={<Register setUser={setUser} />} />
            <Route
              path="/cart"
              element={
                <Cart
                  cart={cart}
                  setCart={setCart}
                  user={user}
                  setShowAuthModal={setShowAuthModal}
                  setTickets={setTickets}
                  backend={backend}
                />
              }
            />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/payment-methods" element={<PaymentMethods />} />
            <Route path="/admin" element={<AdminPanel user={user} backend={backend} />} />
          </Routes>
        </main>
        {showAuthModal && <AuthModal setShow={setShowAuthModal} onLogin={handleLogin} />}
        <Footer />
      </div>
    </Router>
  );
};

export default App;