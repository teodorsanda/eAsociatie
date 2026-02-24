# eAsociație - Product Requirements Document

## Project Overview
**eAsociație** - Romanian Housing Association Management Platform (Asociații de Proprietari)

A comprehensive multi-role web interface for managing housing associations, including property management, expense tracking, payments, maintenance requests, and resident communication.

## Original Problem Statement
Create an interface for the eAsociatie GitHub repository (teodorsanda/eAsociatie) - a Romanian housing association management API.

## User Personas

### 1. Property Administrator (property_admin)
- Manages multiple associations
- Full system access
- Creates expense lists, manages users, handles finances

### 2. Association Administrator (association_admin)
- Manages single association
- Creates announcements, expense lists
- Handles maintenance requests

### 3. Owner (owner)
- Views own apartment details
- Pays maintenance fees
- Submits maintenance requests
- Views announcements

### 4. Tenant (tenant)
- Limited view of apartment
- Views announcements
- Submits maintenance requests

## Core Requirements

### Implemented Features (v1.0)

#### Authentication
- [x] Login with email/password
- [x] Registration with GDPR consent
- [x] JWT token authentication
- [x] Protected routes

#### Dashboard
- [x] Role-based welcome message
- [x] Stats cards (Balance, Pending Payments, Apartments, Residents)
- [x] Recent announcements
- [x] Maintenance requests overview
- [x] Quick action buttons

#### Apartments Management
- [x] List view with pagination
- [x] Search functionality
- [x] Detail view modal
- [x] Edit/Add dialogs (admin only)
- [x] Meter tracking (water, gas, electricity)
- [x] Balance display per apartment

#### Expense Lists
- [x] Monthly expense list cards
- [x] Status badges (Published, Draft)
- [x] Total amount display
- [x] Expense items breakdown
- [x] Filterable tabs

#### Payments
- [x] Payment history table
- [x] Stats (Total collected, Pending, Transactions)
- [x] Payment method icons
- [x] Status badges
- [x] Record payment dialog (admin)

#### Announcements
- [x] Announcement cards with types (Urgent, Event, General)
- [x] Search functionality
- [x] Create announcement dialog (admin)
- [x] Expiry dates

#### Maintenance Requests
- [x] Request cards with category icons
- [x] Priority badges (High, Medium, Low)
- [x] Status badges (Open, In Progress, Resolved)
- [x] Stats overview
- [x] Submit request dialog
- [x] Detail view modal

#### UI/UX Features
- [x] System theme preference (Auto/Light/Dark)
- [x] Bilingual support (Romanian/English)
- [x] Modern/Minimal design with warm tones
- [x] Responsive sidebar navigation
- [x] Association switcher
- [x] User profile display

## Technical Stack

### Frontend
- React 18 with Create React App
- Tailwind CSS with custom design system
- React Router DOM for navigation
- i18next for internationalization
- Radix UI primitives
- Lucide React icons

### Backend
- FastAPI (Python)
- Mock in-memory database
- JWT authentication

### Design System
- Primary: Terracotta (#A65D57)
- Secondary: Sage Green (#5F6F52)
- Background: Bone White (#F9F7F2)
- Fonts: Manrope (headings), Inter (body)

## What's Been Implemented

### Date: January 2025

1. **Project Setup**
   - React frontend with Tailwind CSS
   - FastAPI backend with mock authentication
   - Design system implementation

2. **Core Pages**
   - Login/Register pages
   - Dashboard with stats
   - Apartments page with CRUD
   - Expenses page with expense lists
   - Payments page with history
   - Announcements page
   - Maintenance requests page

3. **Components**
   - UI components (Button, Card, Input, Badge, Table, Dialog, etc.)
   - Dashboard layout with sidebar
   - Auth context provider
   - Theme context provider

## Prioritized Backlog

### P0 - Critical
- [ ] Connect to real PostgreSQL database
- [ ] Email verification flow
- [ ] Password reset functionality

### P1 - High Priority
- [ ] Residents management page
- [ ] Meetings management page
- [ ] Documents upload/download
- [ ] Settings page with profile editing

### P2 - Medium Priority
- [ ] PDF export for expense lists
- [ ] Payment reminders via email
- [ ] Real-time notifications
- [ ] Report generation

### P3 - Nice to Have
- [ ] Mobile app (React Native)
- [ ] Online payment integration (Stripe)
- [ ] SMS notifications
- [ ] Data import/export (Excel)

## Next Tasks

1. Implement remaining placeholder pages (Residents, Meetings, Documents, Settings)
2. Add real API integration when PostgreSQL is available
3. Implement email verification flow
4. Add PDF generation for expense lists
5. Implement notification system
