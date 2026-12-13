import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Editor from './pages/Editor';

function Layout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] text-slate-100 flex flex-col">
      {/* Navbar */}
      <nav className="flex-none z-50 px-6 py-3 border-b border-white/15 bg-black/10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1
            className="text-5xl font-bold tracking-wide font-jersey text-[#DBB000] cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => navigate('/')}
          >
            IMAGO
          </h1>
          <div className="flex row-auto gap-8 text-[25px] font-jersey">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `transition duration-150 delay-80 hover:-translate-y-1 hover:scale-120 hover:text-[#DBB000] hover:delay-50 ${isActive ? 'text-[#DBB000] border-b-2 border-[#DBB000]' : ''
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/editor"
              className={({ isActive }) =>
                `transition duration-150 delay-80 hover:-translate-y-1 hover:scale-120 hover:text-[#DBB000] hover:delay-50 ${isActive ? 'text-[#DBB000] border-b-2 border-[#DBB000]' : ''
                }`
              }
            >
              Editor
            </NavLink>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/editor" element={<Editor />} />
      </Routes>

      {/* Footer */}
      <footer className="flex-none border-t border-white/10 py-3 px-6 flex justify-center items-center text-[10px] text-[#DBB000]">
        <p>© 2026 IMAGO. All rights reserved.</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;