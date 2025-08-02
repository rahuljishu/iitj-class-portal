import React from 'react';
import { Outlet } from 'react-router-dom';

function Layout() {
  return (
    <div className="App">
      <header className="app-header">
        <img src="/images/logo.png" alt="IIT Jodhpur Logo" className="logo" />
        <div className="header-text">
          <h1>Indian Institute of Technology Jodhpur</h1>
          <p>M.Tech DCS (Executive) 2024 Batch</p>
          <p>Autumn 2025 Semester</p>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;