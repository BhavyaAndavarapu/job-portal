import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import api from './api/axios';
import App from './App';

jest.mock('./api/axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() }
    }
  }
}));

global.IS_REACT_ACT_ENVIRONMENT = true;

describe('JobPortal UI pages', () => {
  let container;
  let root;

  beforeEach(() => {
    localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    window.scrollTo = jest.fn();

    api.get.mockImplementation((url) => {
      if (url === '/jobs') {
        return Promise.resolve({
          data: {
            jobs: [
              {
                id: 1,
                company_id: 10,
                title: 'Senior Product Designer',
                company_name: 'Linear Studio',
                description: 'Design end-to-end workflows and design systems.',
                location: 'Remote',
                job_type: 'full-time',
                salary_min: 120000,
                salary_max: 160000,
                status: 'open',
                created_at: new Date().toISOString()
              }
            ]
          }
        });
      }
      if (url === '/companies') {
        return Promise.resolve({
          data: [
            {
              id: 10,
              recruiter_id: 99,
              name: 'Linear Studio',
              description: 'Crafting developer tools.',
              website: 'https://example.com'
            }
          ]
        });
      }
      if (url === '/applications/me') {
        return Promise.resolve({
          data: [
            {
              id: 5,
              job_id: 1,
              job_title: 'Senior Product Designer',
              company_name: 'Linear Studio',
              status: 'shortlisted',
              cover_letter: 'Excited to contribute!',
              applied_at: new Date().toISOString()
            }
          ]
        });
      }
      if (url === '/jobs/my') {
        return Promise.resolve({
          data: {
            jobs: [
              {
                id: 1,
                company_id: 10,
                title: 'Senior Product Designer',
                company_name: 'Linear Studio',
                description: 'Design systems',
                location: 'Remote',
                job_type: 'full-time',
                status: 'open',
                created_at: new Date().toISOString()
              }
            ]
          }
        });
      }
      if (url.startsWith('/applications/job/')) {
        return Promise.resolve({
          data: [
            {
              id: 7,
              candidate_name: 'Jordan Lee',
              candidate_email: 'jordan@example.com',
              skills: 'Figma, React, CSS',
              experience_years: 5,
              status: 'under_review',
              applied_at: new Date().toISOString()
            }
          ]
        });
      }
      return Promise.resolve({ data: [] });
    });
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    jest.clearAllMocks();
  });

  test('renders job discovery hero, cards, and detail panel on /', async () => {
    window.history.pushState({}, '', '/');
    await act(async () => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('Find your next role, without the noise.');
    expect(container.textContent).toContain('Senior Product Designer');
    expect(container.textContent).toContain('Linear Studio');
    expect(container.textContent).toContain('$120k – $160k');
    expect(container.textContent).toContain('About Linear Studio');
  });

  test('renders Login page and navigates to Register page', async () => {
    window.history.pushState({}, '', '/login');
    await act(async () => {
      root.render(<App />);
    });
    expect(container.textContent).toContain('Sign in');
    expect(container.textContent).toContain('Welcome back to your career workspace.');

    const registerLink = container.querySelector('a[href="/register"]');
    expect(registerLink).not.toBeNull();
    await act(async () => {
      registerLink.click();
    });

    expect(container.textContent).toContain('Create your account');
    expect(container.textContent).toContain('Candidate');
    expect(container.textContent).toContain('Recruiter');
  });

  test('renders candidate applications tracker for authenticated candidate', async () => {
    localStorage.setItem('token', 'fake-jwt');
    localStorage.setItem('user', JSON.stringify({ id: 2, name: 'Maya', role: 'candidate' }));
    window.history.pushState({}, '', '/my-applications');

    await act(async () => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('My Applications');
    expect(container.textContent).toContain('Senior Product Designer');
    expect(container.textContent).toContain('Shortlisted');
  });

  test('renders recruiter hub with postings and applicants for authenticated recruiter', async () => {
    localStorage.setItem('token', 'fake-jwt');
    localStorage.setItem('user', JSON.stringify({ id: 99, name: 'Sam', role: 'recruiter' }));
    window.history.pushState({}, '', '/recruiter/dashboard');

    await act(async () => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('Recruiter Hub');
    expect(container.textContent).toContain('Senior Product Designer');
    expect(container.textContent).toContain('Jordan Lee');
    expect(container.textContent).toContain('Figma');
  });

  test('redirects to Login with notice when stored JWT is expired', async () => {
    const expiredPayload = btoa(JSON.stringify({ id: 2, exp: 1000000 })).replace(/=/g, '');
    localStorage.setItem('token', `header.${expiredPayload}.sig`);
    localStorage.setItem('user', JSON.stringify({ id: 2, name: 'Maya', role: 'candidate' }));
    window.history.pushState({}, '', '/my-applications');

    await act(async () => {
      root.render(<App />);
    });

    expect(window.location.pathname).toBe('/login');
    expect(container.textContent).toContain('Your previous session expired or is no longer valid. Please sign in again.');
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('renders 404 page on unknown routes', async () => {
    window.history.pushState({}, '', '/unknown-route-xyz');
    await act(async () => {
      root.render(<App />);
    });
    expect(container.textContent).toContain('Page not found');
  });
});
