import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import FerrariQuiz from './Quiz';
import AdminDashboard from './AdminDashboard';
import { createClient } from '@supabase/supabase-js';
import { SessionContextProvider } from '@supabase/auth-helpers-react';

// Create Supabase client
const supabase = createClient(
  process.env.REACT_APP_SUPABASE_URL,
  process.env.REACT_APP_SUPABASE_ANON_KEY
);

function App() {
  return (
    <SessionContextProvider supabaseClient={supabase}>
      <BrowserRouter basename="/hclsoftware-quiz">
        <Routes>
          <Route path="/" element={<FerrariQuiz />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
    </SessionContextProvider>
  );
}

export default App;