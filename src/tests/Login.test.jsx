import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Login from '../pages/Login';

const renderLogin = () => {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </AuthProvider>
  );
};

describe('Login & Registration UI tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders login form by default and switches to registration tab', () => {
    renderLogin();
    expect(screen.getByLabelText(/Hero Name or Email Address/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Summon Hero/i }));
    expect(screen.getByLabelText(/Hero Name \/ Adventurer Tag/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone Number/i)).toBeInTheDocument();
  });

  test('displays inline validation errors for invalid registration inputs', () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: /Summon Hero/i }));

    fireEvent.change(screen.getByLabelText(/Hero Name \/ Adventurer Tag/i), { target: { value: 'A' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'invalid-email' } });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: '123' } });
    fireEvent.change(screen.getByLabelText(/Secret Rune \/ Password/i), { target: { value: '123' } });

    fireEvent.click(screen.getByRole('button', { name: /SUMMON HERO & EMBARK/i }));

    expect(screen.getByText(/at least 3 characters long/i)).toBeInTheDocument();
    expect(screen.getByText(/valid email format/i)).toBeInTheDocument();
    expect(screen.getByText(/valid 10-digit phone number/i)).toBeInTheDocument();
    expect(screen.getByText(/at least 6 characters/i)).toBeInTheDocument();
  });
});
