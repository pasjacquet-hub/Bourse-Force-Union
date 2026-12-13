'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  Lock, TrendingUp, Vote, Shield, PlusCircle, CheckCircle2,
  Eye, EyeOff, Percent, LogOut, ThumbsUp, ThumbsDown, MinusCircle,
  Search, Layers, ArrowRight, X, BarChart3, ExternalLink, UserPlus, LogIn
} from 'lucide-react';

// 🔐 CODE D'INVITATION POUR VOS BÊTA-TESTEURS :
const CLUB_INVITE_CODE = 'BETACLUB2026';

// 📊 CATALOGUE DES 13 SECTEURS EN CAMAÏEU DE BLEU
const SECTORS_DATA = [
  {
    id: 'tech',
    name: '1. Technologie & IA',
    color: 'border-l-4 border-l-slate-900 bg-slate-900/90',
    badge: 'bg-blue-950 text-blue-300',
    stocks: [
      { ticker: 'ASML', name: 'ASML Holding', country: 'Pays-Bas', envelope: 'PEA', cagr3y: '+18%', per: '32x', div: '0.8%', risk: 'Modéré', trend: [620, 680, 740, 815] },
      { ticker: 'SAP', name: 'SAP SE', country: 'Allemagne', envelope: 'PEA', cagr3y: '+11%', per: '34x', div: '1.1%', risk: 'Modéré', trend: [135, 165, 195, 225] },
      { ticker: 'DSY', name: 'Dassault Systèmes', country: 'France', envelope: 'PEA', cagr3y: '+9%', per: '28x', div: '0.7%', risk: 'Modéré', trend: [38, 42, 36, 39] },
      { ticker: 'STMPA', name: 'STMicroelectronics', country: 'France/Italie', envelope: 'PEA', cagr3y: '+7%', per: '16x', div: '1.2%', risk: 'Élevé', trend: [44, 41, 28, 31] },
      { ticker: 'CAP', name: 'Capgemini', country: 'France', envelope: 'PEA', cagr3y: '+8%', per: '17x', div: '1.9%', risk: 'Modéré', trend: [175, 195, 180, 192] },
      { ticker: 'NVDA', name: 'NVIDIA', country: 'États-Unis', envelope: 'CTO', cagr3y: '+95%', per: '38x', div: '0.03%', risk: 'Élevé', trend: [45, 88, 125, 142] },
      { ticker: 'MSFT', name: 'Microsoft', country: 'États-Unis', envelope: 'CTO', cagr3y: '+15%', per: '33x', div: '0.7%', risk: 'Faible', trend: [330, 390, 425, 455] },
      { ticker: 'AAPL', name: 'Apple', country: 'États-Unis', envelope: 'CTO', cagr3y: '+6%', per: '31x', div: '0.5%', risk: 'Faible', trend: [175, 195, 225, 238] },
      { ticker: 'TSM', name: 'TSMC', country: 'Taïwan', envelope: 'CTO', cagr3y: '+24%', per: '25x', div: '1.4%', risk: 'Modéré', trend: [95, 140, 185, 205] },
      { ticker: 'GOOGL', name: 'Alphabet', country: 'États-Unis', envelope: 'CTO', cagr3y: '+13%', per: '22x', div: '0.5%', risk: 'Faible', trend: [125, 155, 175, 190] },
    ]
  },
  {
    id: 'defense',
    name: '2. Défense & Aérospatial',
    color: 'border-l-4 border-l-blue-950 bg-slate-900/90',
    badge: 'bg-blue-900 text-blue-200',
    stocks: [
      { ticker: 'SAF', name: 'Safran', country: 'France', envelope: 'PEA', cagr3y: '+19%', per: '27x', div: '1.2%', risk: 'Faible', trend: [150, 185, 205, 224] },
      { ticker: 'HO', name: 'Thales', country: 'France', envelope: 'PEA', cagr3y: '+12%', per: '19x', div: '2.1%', risk: 'Faible', trend: [135, 150, 155, 168] },
      { ticker: 'RHM', name: 'Rheinmetall', country: 'Allemagne', envelope: 'PEA', cagr3y: '+34%', per: '29x', div: '1.3%', risk: 'Modéré', trend: [260, 480, 560, 640] },
      { ticker: 'LDO', name: 'Leonardo', country: 'Italie', envelope: 'PEA', cagr3y: '+14%', per: '16x', div: '1.4%', risk: 'Modéré', trend: [12, 19, 23, 27] },
      { ticker: 'AIR', name: 'Airbus', country: 'France/Pays-Bas', envelope: 'PEA', cagr3y: '+11%', per: '23x', div: '1.4%', risk: 'Modéré', trend: [128, 155, 142, 162] },
      { ticker: 'LMT', name: 'Lockheed Martin', country: 'États-Unis', envelope: 'CTO', cagr3y: '+6%', per: '19x', div: '2.5%', risk: 'Faible', trend: [440, 470, 540, 565] },
      { ticker: 'RTX', name: 'RTX Corp.', country: 'États-Unis', envelope: 'CTO', cagr3y: '+9%', per: '21x', div: '2.1%', risk: 'Faible', trend: [85, 102, 118, 126] },
      { ticker: 'NOC', name: 'Northrop Grumman', country: 'États-Unis', envelope: 'CTO', cagr3y: '+7%', per: '18x', div: '1.7%', risk: 'Faible', trend: [450, 475, 510, 525] },
      { ticker: 'GD', name: 'General Dynamics', country: 'États-Unis', envelope: 'CTO', cagr3y: '+8%', per: '19x', div: '1.9%', risk: 'Faible', trend: [230, 275, 295, 305] },
      { ticker: 'BA.', name: 'BAE Systems', country: 'Royaume-Uni', envelope: 'CTO', cagr3y: '+13%', per: '18x', div: '2.4%', risk: 'Faible', trend: [10, 12.5, 13.2, 14.1] },
    ]
  },
  {
    id: 'energy',
    name: '3. Énergie & Pétrole',
    color: 'border-l-4 border-l-blue-900 bg-slate-900/90',
    badge: 'bg-blue-900/70 text-sky-200',
    stocks: [
      { ticker: 'TTE', name: 'TotalEnergies', country: 'France', envelope: 'PEA', cagr3y: '+8%', per: '8.5x', div: '5.4%', risk: 'Faible', trend: [58, 63, 61, 64] },
      { ticker: 'ENI', name: 'Eni', country: 'Italie', envelope: 'PEA', cagr3y: '+6%', per: '8x', div: '6.8%', risk: 'Modéré', trend: [14, 15, 14.2, 14.8] },
      { ticker: 'REP', name: 'Repsol', country: 'Espagne', envelope: 'PEA', cagr3y: '+7%', per: '6.5x', div: '7.2%', risk: 'Modéré', trend: [13.5, 14.8, 12.5, 13.1] },
      { ticker: 'GTT', name: 'GTT', country: 'France', envelope: 'PEA', cagr3y: '+22%', per: '17x', div: '5.1%', risk: 'Modéré', trend: [105, 132, 138, 146] },
      { ticker: 'TE', name: 'Technip Energies', country: 'France', envelope: 'PEA', cagr3y: '+10%', per: '12x', div: '2.5%', risk: 'Modéré', trend: [20, 22, 23, 25.5] },
      { ticker: 'XOM', name: 'ExxonMobil', country: 'États-Unis', envelope: 'CTO', cagr3y: '+9%', per: '13x', div: '3.3%', risk: 'Faible', trend: [105, 114, 118, 122] },
      { ticker: 'CVX', name: 'Chevron', country: 'États-Unis', envelope: 'CTO', cagr3y: '+7%', per: '14x', div: '4.2%', risk: 'Faible', trend: [152, 158, 150, 160] },
      { ticker: 'SHEL', name: 'Shell', country: 'Royaume-Uni', envelope: 'CTO', cagr3y: '+8%', per: '9.5x', div: '4.0%', risk: 'Faible', trend: [29, 32, 31, 33] },
      { ticker: 'COP', name: 'ConocoPhillips', country: 'États-Unis', envelope: 'CTO', cagr3y: '+10%', per: '13x', div: '2.9%', risk: 'Modéré', trend: [110, 118, 108, 115] },
      { ticker: 'SLB', name: 'SLB', country: 'États-Unis', envelope: 'CTO', cagr3y: '+14%', per: '13x', div: '2.4%', risk: 'Modéré', trend: [48, 51, 43, 46] },
    ]
  },
  {
    id: 'finance',
    name: '4. Finance & Bancaires',
    color: 'border-l-4 border-l-blue-800 bg-slate-900/90',
    badge: 'bg-blue-800/70 text-blue-200',
    stocks: [
      { ticker: 'BNP', name: 'BNP Paribas', country: 'France', envelope: 'PEA', cagr3y: '+9%', per: '7.5x', div: '6.9%', risk: 'Modéré', trend: [57, 63, 61, 66] },
      { ticker: 'CS', name: 'AXA', country: 'France', envelope: 'PEA', cagr3y: '+8%', per: '10x', div: '5.6%', risk: 'Faible', trend: [28, 32, 34, 36.5] },
      { ticker: 'ALV', name: 'Allianz', country: 'Allemagne', envelope: 'PEA', cagr3y: '+8%', per: '11x', div: '4.8%', risk: 'Faible', trend: [225, 260, 285, 302] },
      { ticker: 'SAN', name: 'Banco Santander', country: 'Espagne', envelope: 'PEA', cagr3y: '+12%', per: '6.8x', div: '4.3%', risk: 'Modéré', trend: [3.5, 4.4, 4.6, 4.9] },
      { ticker: 'ISP', name: 'Intesa Sanpaolo', country: 'Italie', envelope: 'PEA', cagr3y: '+14%', per: '8x', div: '7.5%', risk: 'Modéré', trend: [2.4, 3.3, 3.8, 4.1] },
      { ticker: 'JPM', name: 'JPMorgan Chase', country: 'États-Unis', envelope: 'CTO', cagr3y: '+13%', per: '13x', div: '2.1%', risk: 'Faible', trend: [148, 195, 225, 248] },
      { ticker: 'BRK.B', name: 'Berkshire Hathaway', country: 'États-Unis', envelope: 'CTO', cagr3y: '+11%', per: '21x', div: '0%', risk: 'Faible', trend: [350, 410, 455, 475] },
      { ticker: 'V', name: 'Visa', country: 'États-Unis', envelope: 'CTO', cagr3y: '+11%', per: '28x', div: '0.8%', risk: 'Faible', trend: [240, 275, 290, 315] },
      { ticker: 'BAC', name: 'Bank of America', country: 'États-Unis', envelope: 'CTO', cagr3y: '+9%', per: '12x', div: '2.4%', risk: 'Modéré', trend: [30, 38, 42, 46] },
      { ticker: 'BLK', name: 'BlackRock', country: 'États-Unis', envelope: 'CTO', cagr3y: '+10%', per: '22x', div: '2.0%', risk: 'Faible', trend: [710, 810, 960, 1030] },
    ]
  },
  {
    id: 'health',
    name: '5. Santé & Pharmacie',
    color: 'border-l-4 border-l-blue-700 bg-slate-900/90',
    badge: 'bg-blue-700/70 text-blue-100',
    stocks: [
      { ticker: 'NOVO-B', name: 'Novo Nordisk', country: 'Danemark', envelope: 'PEA', cagr3y: '+28%', per: '31x', div: '1.3%', risk: 'Modéré', trend: [92, 125, 112, 118] },
      { ticker: 'SAN.PA', name: 'Sanofi', country: 'France', envelope: 'PEA', cagr3y: '+6%', per: '12x', div: '3.8%', risk: 'Faible', trend: [92, 90, 98, 101] },
      { ticker: 'EL', name: 'EssilorLuxottica', country: 'France', envelope: 'PEA', cagr3y: '+9%', per: '30x', div: '1.7%', risk: 'Faible', trend: [175, 200, 220, 238] },
      { ticker: 'BAYN', name: 'Bayer', country: 'Allemagne', envelope: 'PEA', cagr3y: '+1%', per: '7x', div: '0.5%', risk: 'Élevé', trend: [48, 28, 25, 22] },
      { ticker: 'UCB', name: 'UCB', country: 'Belgique', envelope: 'PEA', cagr3y: '+15%', per: '26x', div: '0.8%', risk: 'Modéré', trend: [78, 125, 165, 185] },
      { ticker: 'LLY', name: 'Eli Lilly', country: 'États-Unis', envelope: 'CTO', cagr3y: '+31%', per: '42x', div: '0.7%', risk: 'Modéré', trend: [540, 760, 810, 845] },
      { ticker: 'UNH', name: 'UnitedHealth Group', country: 'États-Unis', envelope: 'CTO', cagr3y: '+12%', per: '20x', div: '1.4%', risk: 'Faible', trend: [505, 515, 580, 595] },
      { ticker: 'JNJ', name: 'Johnson & Johnson', country: 'États-Unis', envelope: 'CTO', cagr3y: '+5%', per: '15x', div: '3.1%', risk: 'Faible', trend: [158, 155, 160, 162] },
      { ticker: 'ABBV', name: 'AbbVie', country: 'États-Unis', envelope: 'CTO', cagr3y: '+6%', per: '17x', div: '3.2%', risk: 'Faible', trend: [148, 170, 190, 196] },
      { ticker: 'ROG', name: 'Roche', country: 'Suisse', envelope: 'CTO', cagr3y: '+4%', per: '14x', div: '3.6%', risk: 'Faible', trend: [265, 240, 260, 272] },
    ]
  },
  {
    id: 'luxury',
    name: '6. Luxe & Conso. Discrétionnaire',
Utilisez le code avec précaution.
color: 'border-l-4 border-l-blue-600 bg-slate-900/90',
badge: 'bg-blue-600/70 text-white',
stocks: [
{ ticker: 'MC', name: 'LVMH', country: 'France', envelope: 'PEA', cagr3y: '+9%', per: '22x', div: '2.1%', risk: 'Modéré', trend: [740, 780, 640, 665] },
{ ticker: 'RMS', name: 'Hermès International', country: 'France', envelope: 'PEA', cagr3y: '+17%', per: '48x', div: '0.8%', risk: 'Faible', trend: [1850, 2250, 2150, 2320] },
{ ticker: 'RACE', name: 'Ferrari', country: 'Pays-Bas/Italie', envelope: 'PEA', cagr3y: '+16%', per: '49x', div: '0.6%', risk: 'Faible', trend: [290, 380, 420, 445] },
{ ticker: 'ITX', name: 'Inditex (Zara)', country: 'Espagne', envelope: 'PEA', cagr3y: '+12%', per: '25x', div: '2.9%', risk: 'Faible', trend: [35, 44, 51, 54] },
{ ticker: 'OR', name: "L'Oréal", country: 'France', envelope: 'PEA', cagr3y: '+10%', per: '28x', div: '1.9%', risk: 'Faible', trend: [405, 440, 360, 375] },
{ ticker: 'AMZN', name: 'Amazon', country: 'États-Unis', envelope: 'CTO', cagr3y: '+12%', per: '36x', div: '0%', risk: 'Modéré', trend: [135, 178, 195, 218] },
{ ticker: 'TSLA', name: 'Tesla', country: 'États-Unis', envelope: 'CTO', cagr3y: '+15%', per: '75x', div: '0%', risk: 'Élevé', trend: [240, 190, 260, 340] },
{ ticker: 'HD', name: 'Home Depot', country: 'États-Unis', envelope: 'CTO', cagr3y: '+5%', per: '25x', div: '2.2%', risk: 'Faible', trend: [315, 355, 395, 415] },
{ ticker: 'MCD', name: "McDonald's", country: 'États-Unis', envelope: 'CTO', cagr3y: '+7%', per: '24x', div: '2.3%', risk: 'Faible', trend: [280, 275, 295, 302] },
{ ticker: '7203.T', name: 'Toyota Motor', country: 'Japon', envelope: 'CTO', cagr3y: '+11%', per: '9x', div: '2.8%', risk: 'Modéré', trend: [2400, 3100, 2700, 2850] },
]
},
{
id: 'industry',
name: '7. Industrie & Infrastructures',
color: 'border-l-4 border-l-sky-600 bg-slate-900/90',
badge: 'bg-sky-700/70 text-sky-100',
stocks: [
{ ticker: 'SU', name: 'Schneider Electric', country: 'France', envelope: 'PEA', cagr3y: '+13%', per: '26x', div: '1.5%', risk: 'Faible', trend: [160, 205, 232, 242] },
{ ticker: 'SIE', name: 'Siemens', country: 'Allemagne', envelope: 'PEA', cagr3y: '+9%', per: '17x', div: '2.6%', risk: 'Faible', trend: [145, 175, 182, 194] },
{ ticker: 'DG', name: 'Vinci', country: 'France', envelope: 'PEA', cagr3y: '+10%', per: '12x', div: '4.3%', risk: 'Faible', trend: [104, 114, 105, 108] },
{ ticker: 'AI', name: 'Air Liquide', country: 'France', envelope: 'PEA', cagr3y: '+7%', per: '24x', div: '2.0%', risk: 'Faible', trend: [152, 172, 168, 174] },
{ ticker: 'SGO', name: 'Saint-Gobain', country: 'France', envelope: 'PEA', cagr3y: '+8%', per: '13x', div: '2.5%', risk: 'Modéré', trend: [58, 74, 82, 88] },
{ ticker: 'CAT', name: 'Caterpillar', country: 'États-Unis', envelope: 'CTO', cagr3y: '+11%', per: '18x', div: '1.4%', risk: 'Modéré', trend: [265, 340, 375, 395] },
{ ticker: 'GE', name: 'GE Aerospace', country: 'États-Unis', envelope: 'CTO', cagr3y: '+14%', per: '32x', div: '0.6%', risk: 'Modéré', trend: [95, 155, 175, 188] },
{ ticker: 'HON', name: 'Honeywell', country: 'États-Unis', envelope: 'CTO', cagr3y: '+6%', per: '21x', div: '2.0%', risk: 'Faible', trend: [195, 205, 215, 226] },
{ ticker: 'UNP', name: 'Union Pacific', country: 'États-Unis', envelope: 'CTO', cagr3y: '+5%', per: '21x', div: '2.2%', risk: 'Faible', trend: [215, 240, 238, 245] },
{ ticker: 'ABBN', name: 'ABB', country: 'Suisse', envelope: 'CTO', cagr3y: '+10%', per: '23x', div: '1.8%', risk: 'Faible', trend: [34, 45, 49, 52] },
]
},
{
id: 'utilities',
name: '8. Utilities & Collectivités',
color: 'border-l-4 border-l-sky-500 bg-slate-900/90',
badge: 'bg-sky-600/70 text-white',
stocks: [
{ ticker: 'IBE', name: 'Iberdrola', country: 'Espagne', envelope: 'PEA', cagr3y: '+8%', per: '16x', div: '4.2%', risk: 'Faible', trend: [11, 12, 13.4, 13.9] },
{ ticker: 'ENEL', name: 'Enel', country: 'Italie', envelope: 'PEA', cagr3y: '+5%', per: '11x', div: '6.3%', risk: 'Faible', trend: [6.1, 6.5, 6.9, 7.1] },
{ ticker: 'ENGI', name: 'Engie', country: 'France', envelope: 'PEA', cagr3y: '+7%', per: '9x', div: '8.5%', risk: 'Faible', trend: [14.5, 15.2, 15.6, 15.8] },
{ ticker: 'VIE', name: 'Veolia', country: 'France', envelope: 'PEA', cagr3y: '+11%', per: '14x', div: '4.5%', risk: 'Faible', trend: [27, 29, 30, 30.5] },
{ ticker: 'EOAN', name: 'E.ON', country: 'Allemagne', envelope: 'PEA', cagr3y: '+6%', per: '12x', div: '4.4%', risk: 'Faible', trend: [11.5, 12.4, 12.8, 12.6] },
{ ticker: 'NEE', name: 'NextEra Energy', country: 'États-Unis', envelope: 'CTO', cagr3y: '+9%', per: '21x', div: '2.7%', risk: 'Faible', trend: [62, 72, 81, 78] },
{ ticker: 'SO', name: 'Southern Company', country: 'États-Unis', envelope: 'CTO', cagr3y: '+6%', per: '21x', div: '3.2%', risk: 'Faible', trend: [69, 78, 88, 89] },
{ ticker: 'DUK', name: 'Duke Energy', country: 'États-Unis', envelope: 'CTO', cagr3y: '+5%', per: '19x', div: '3.6%', risk: 'Faible', trend: [92, 102, 114, 116] },
{ ticker: 'CEG', name: 'Constellation Energy', country: 'États-Unis', envelope: 'CTO', cagr3y: '+16%', per: '28x', div: '0.6%', risk: 'Modéré', trend: [110, 195, 255, 265] },
{ ticker: 'NG.', name: 'National Grid', country: 'Royaume-Uni', envelope: 'CTO', cagr3y: '+5%', per: '14x', div: '5.1%', risk: 'Faible', trend: [9.8, 9.6, 10.1, 10.2] },
]
},
{
id: 'staples',
name: '9. Consommation de Base',
color: 'border-l-4 border-l-sky-400 bg-slate-900/90',
badge: 'bg-sky-500/30 text-sky-200',
stocks: [
{ ticker: 'BN', name: 'Danone', country: 'France', envelope: 'PEA', cagr3y: '+5%', per: '17x', div: '3.3%', risk: 'Faible', trend: [55, 59, 64, 66] },
{ ticker: 'RI', name: 'Pernod Ricard', country: 'France', envelope: 'PEA', cagr3y: '+4%', per: '15x', div: '4.1%', risk: 'Modéré', trend: [165, 142, 118, 114] },
{ ticker: 'ABI', name: 'AB InBev', country: 'Belgique', envelope: 'PEA', cagr3y: '+5%', per: '16x', div: '1.6%', risk: 'Faible', trend: [53, 57, 58, 56] },
{ ticker: 'HEIA', name: 'Heineken', country: 'Pays-Bas', envelope: 'PEA', cagr3y: '+6%', per: '15x', div: '2.3%', risk: 'Faible', trend: [86, 90, 78, 75] },
{ ticker: 'CA', name: 'Carrefour', country: 'France', envelope: 'PEA', cagr3y: '+5%', per: '9x', div: '5.8%', risk: 'Modéré', trend: [16.5, 15.2, 14.8, 14.5] },
{ ticker: 'PG', name: 'Procter & Gamble', country: 'États-Unis', envelope: 'CTO', cagr3y: '+5%', per: '25x', div: '2.3%', risk: 'Faible', trend: [148, 162, 170, 174] },
{ ticker: 'WMT', name: 'Walmart', country: 'États-Unis', envelope: 'CTO', cagr3y: '+7%', per: '33x', div: '1.0%', risk: 'Faible', trend: [53, 66, 82, 91] },
{ ticker: 'KO', name: 'Coca-Cola', country: 'États-Unis', envelope: 'CTO', cagr3y: '+6%', per: '22x', div: '3.0%', risk: 'Faible', trend: [58, 62, 67, 65] },
{ ticker: 'COST', name: 'Costco Wholesale', country: 'États-Unis', envelope: 'CTO', cagr3y: '+9%', per: '51x', div: '0.5%', risk: 'Faible', trend: [560, 780, 910, 965] },
{ ticker: 'NESN', name: 'Nestlé', country: 'Suisse', envelope: 'CTO', cagr3y: '+3%', per: '17x', div: '3.8%', risk: 'Faible', trend: [102, 94, 83, 79] },
]
},
{
id: 'materials',
name: '10. Matériaux & Mines',
color: 'border-l-4 border-l-cyan-400 bg-slate-900/90',
badge: 'bg-cyan-500/30 text-cyan-200',
stocks: [
{ ticker: 'MT', name: 'ArcelorMittal', country: 'Luxembourg', envelope: 'PEA', cagr3y: '+3%', per: '8x', div: '2.1%', risk: 'Élevé', trend: [23, 24, 22, 23.5] },
{ ticker: 'BAS', name: 'BASF', country: 'Allemagne', envelope: 'PEA', cagr3y: '+1%', per: '13x', div: '5.1%', risk: 'Modéré', trend: [44, 48, 45, 44.5] },
{ ticker: 'UMI', name: 'Umicore', country: 'Belgique', envelope: 'PEA', cagr3y: '-2%', per: '11x', div: '3.8%', risk: 'Élevé', trend: [24, 18, 12, 11.2] },
{ ticker: 'ERA', name: 'Eramet', country: 'France', envelope: 'PEA', cagr3y: '+4%', per: '9x', div: '2.5%', risk: 'Élevé', trend: [72, 88, 58, 61] },
{ ticker: 'BOL', name: 'Boliden', country: 'Suède', envelope: 'PEA', cagr3y: '+6%', per: '13x', div: '2.4%', risk: 'Modéré', trend: [290, 330, 325, 340] },
{ ticker: 'BHP', name: 'BHP Group', country: 'Australie', envelope: 'CTO', cagr3y: '+4%', per: '12x', div: '5.2%', risk: 'Modéré', trend: [56, 58, 54, 53] },
{ ticker: 'RIO', name: 'Rio Tinto', country: 'Royaume-Uni', envelope: 'CTO', cagr3y: '+4%', per: '10x', div: '6.1%', risk: 'Modéré', trend: [62, 65, 61, 62] },
{ ticker: 'LIN', name: 'Linde', country: 'États-Unis', envelope: 'CTO', cagr3y: '+7%', per: '29x', div: '1.2%', risk: 'Faible', trend: [385, 440, 465, 470] },
{ ticker: 'FCX', name: 'Freeport-McMoRan', country: 'États-Unis', envelope: 'CTO', cagr3y: '+9%', per: '24x', div: '1.3%', risk: 'Élevé', trend: [38, 46, 45, 44] },
{ ticker: 'NEM', name: 'Newmont', country: 'États-Unis', envelope: 'CTO', cagr3y: '+8%', per: '14x', div: '2.3%', risk: 'Modéré', trend: [39, 41, 52, 46] },
]
},
{
id: 'growth',
name: '11. Hyper-Croissance (CA 3 ans)',
color: 'border-l-4 border-l-indigo-500 bg-slate-900/90',
badge: 'bg-indigo-500/30 text-indigo-200',
stocks: [
{ ticker: 'KOG', name: 'Kongsberg Gruppen', country: 'Norvège', envelope: 'PEA', cagr3y: '+21%', per: '34x', div: '1.1%', risk: 'Modéré', trend: [460, 780, 1080, 1220] },
{ ticker: 'BESI', name: 'BE Semiconductor', country: 'Pays-Bas', envelope: 'PEA', cagr3y: '+17%', per: '36x', div: '1.8%', risk: 'Élevé', trend: [105, 145, 112, 124] },
{ ticker: 'PLNW', name: 'Planisware', country: 'France', envelope: 'PEA', cagr3y: '+18%', per: '32x', div: '0.9%', risk: 'Modéré', trend: [21, 25, 27, 28.5] },
{ ticker: 'VU', name: 'VusionGroup', country: 'France', envelope: 'PEA', cagr3y: '+26%', per: '29x', div: '0.4%', risk: 'Modéré', trend: [115, 138, 152, 168] },
{ ticker: 'WAVE', name: 'Wavestone', country: 'France', envelope: 'PEA', cagr3y: '+19%', per: '16x', div: '0.8%', risk: 'Modéré', trend: [48, 52, 51, 54] },
{ ticker: 'PLTR', name: 'Palantir Technologies', country: 'États-Unis', envelope: 'CTO', cagr3y: '+25%', per: '95x', div: '0%', risk: 'Élevé', trend: [16, 24, 42, 65] },
{ ticker: 'AVGO', name: 'Broadcom', country: 'États-Unis', envelope: 'CTO', cagr3y: '+24%', per: '32x', div: '1.3%', risk: 'Modéré', trend: [88, 135, 172, 182] },
{ ticker: 'MELI', name: 'MercadoLibre', country: 'Amérique Latine', envelope: 'CTO', cagr3y: '+36%', per: '44x', div: '0%', risk: 'Élevé', trend: [1350, 1620, 1980, 2050] },
{ ticker: 'CRWD', name: 'CrowdStrike', country: 'États-Unis', envelope: 'CTO', cagr3y: '+33%', per: '68x', div: '0%', risk: 'Élevé', trend: [185, 310, 305, 355] },
{ ticker: 'MANH', name: 'Manhattan Associates', country: 'États-Unis', envelope: 'CTO', cagr3y: '+16%', per: '52x', div: '0%', risk: 'Modéré', trend: [195, 235, 275, 290] },
]
},
{
id: 'volatile',
name: '12. Paris Hautement Volatils',
color: 'border-l-4 border-l-indigo-900 bg-slate-900/90',
badge: 'bg-indigo-950 text-indigo-300',
stocks: [
{ ticker: 'VLA', name: 'Valneva', country: 'France', envelope: 'PEA', cagr3y: '+14%', per: 'N/A', div: '0%', risk: 'Très élevé', trend: [5.4, 3.8, 2.9, 2.4] },
{ ticker: 'ABVX', name: 'Abivax', country: 'France', envelope: 'PEA', cagr3y: 'N/A', per: 'N/A', div: '0%', risk: 'Très élevé', trend: [12, 14, 9.5, 8.8] },
{ ticker: 'EXENS', name: 'Exosens', country: 'France', envelope: 'PEA', cagr3y: '+22%', per: '24x', div: '0.5%', risk: 'Élevé', trend: [20, 22, 23.5, 25] },
{ ticker: 'EQS', name: 'Equasens', country: 'France', envelope: 'PEA', cagr3y: '+7%', per: '15x', div: '2.4%', risk: 'Modéré', trend: [64, 52, 46, 48] },
{ ticker: 'DBV', name: 'DBV Technologies', country: 'France', envelope: 'PEA', cagr3y: 'N/A', per: 'N/A', div: '0%', risk: 'Très élevé', trend: [2.8, 1.4, 0.9, 0.7] },
{ ticker: 'IONQ', name: 'IonQ (Quantique)', country: 'États-Unis', envelope: 'CTO', cagr3y: '+85%', per: 'N/A', div: '0%', risk: 'Très élevé', trend: [11, 9, 16, 28] },
{ ticker: 'RKLB', name: 'Rocket Lab USA', country: 'États-Unis', envelope: 'CTO', cagr3y: '+45%', per: 'N/A', div: '0%', risk: 'Très élevé', trend: [5.2, 4.8, 11, 22] },
{ ticker: 'SYM', name: 'Symbotic', country: 'États-Unis', envelope: 'CTO', cagr3y: '+55%', per: 'N/A', div: '0%', risk: 'Très élevé', trend: [38, 42, 28, 34] },
{ ticker: 'QBTS', name: 'D-Wave Quantum', country: 'Canada/US', envelope: 'CTO', cagr3y: '+35%', per: 'N/A', div: '0%', risk: 'Très élevé', trend: [1.5, 1.2, 1.8, 3.1] },
{ ticker: 'CRSP', name: 'CRISPR Therapeutics', country: 'Suisse/US', envelope: 'CTO', cagr3y: 'N/A', per: 'N/A', div: '0%', risk: 'Très élevé', trend: [54, 62, 49, 51] },
]
},
{
id: 'community',
name: '13. Les Pépites de nos Abonnés',
color: 'border-l-4 border-l-cyan-300 bg-slate-900/90',
badge: 'bg-cyan-900/60 text-cyan-200',
stocks: []
}
];
export default function ConsensusClubV3() {
const [session, setSession] = useState(null);
const [loading, setLoading] = useState(true);
const [authMode, setAuthMode] = useState('login');
const [authForm, setAuthForm] = useState({
firstName: '', lastName: '', username: '', email: '', password: '', inviteCode: ''
});
const [authError, setAuthError] = useState('');
const [authSuccess, setAuthSuccess] = useState('');
// Navigation & Données
const [activeTab, setActiveTab] = useState('consensus');
const [holdings, setHoldings] = useState([]);
const [proposals, setProposals] = useState([]);
const [votes, setVotes] = useState([]);
const [personalHoldings, setPersonalHoldings] = useState([]);
const [sharedPortfolios, setSharedPortfolios] = useState([]);
const [visibility, setVisibility] = useState('private');
// Catalogue 13 Secteurs & Historique Valeur
const [selectedSector, setSelectedSector] = useState('tech');
const [searchQuery, setSearchQuery] = useState('');
const [envelopeFilter, setEnvelopeFilter] = useState('ALL');
const [selectedStockModal, setSelectedStockModal] = useState(null);
const [subscriberGems, setSubscriberGems] = useState([]);
const [newGem, setNewGem] = useState({ ticker: '', name: '', country: 'France', envelope: 'PEA' });
// Formulaires Propositions & Portefeuille Personnel
const [newProp, setNewProp] = useState({
ticker: '', name: '', envelope: 'PEA', action_type: 'Achat',
horizon: 'Long terme (> 2 ans)', thesis_bull: '', risks_bear: ''
});
const [newPersonal, setNewPersonal] = useState({
ticker: '', name: '', envelope: 'PEA', quantity: '', avg_price: '', current_price: ''
});
useEffect(() => {
supabase.auth.getSession().then(({ data: { session } }) => {
setSession(session);
if (session) fetchAllData(session.user.id);
setLoading(false);
});
const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
setSession(session);
if (session) fetchAllData(session.user.id);
});
const savedGems = localStorage.getItem('cc_subscriber_gems');
if (savedGems) setSubscriberGems(JSON.parse(savedGems));
return () => subscription.unsubscribe();
}, []);
async function fetchAllData(userId) {
const [
{ data: hData },
{ data: pData },
{ data: vData },
{ data: persData },
{ data: profData },
{ data: allProfs },
{ data: allSharedHoldings }
] = await Promise.all([
supabase.from('consensus_holdings').select('').order('ticker'),
supabase.from('proposals').select('').order('created_at', { ascending: false }),
supabase.from('proposal_votes').select(''),
supabase.from('personal_holdings').select('').eq('user_id', userId),
supabase.from('profiles').select('portfolio_visibility').eq('id', userId).single(),
supabase.from('profiles').select('id, username, portfolio_visibility').neq('portfolio_visibility', 'private'),
supabase.from('personal_holdings').select('*')
]);
if (hData) setHoldings(hData);
if (pData) setProposals(pData);
if (vData) setVotes(vData);
if (persData) setPersonalHoldings(persData);
if (profData) setVisibility(profData.portfolio_visibility);
if (allProfs && allSharedHoldings) {
const merged = allProfs.map((prof) => ({
...prof,
items: allSharedHoldings.filter((item) => item.user_id === prof.id)
}));
setSharedPortfolios(merged);
}
}
async function handleAuthSubmit(e) {
e.preventDefault();
setAuthError('');
setAuthSuccess('');
if (authMode === 'login') {
const { error } = await supabase.auth.signInWithPassword({
email: authForm.email,
password: authForm.password,
});
if (error) setAuthError('Email ou mot de passe incorrect.');
} else {
if (authForm.inviteCode.trim() !== CLUB_INVITE_CODE) {
setAuthError('Code d’invitation invalide.');
return;
}
const { data, error } = await supabase.auth.signUp({
email: authForm.email,
password: authForm.password,
options: {
data: {
first_name: authForm.firstName,
last_name: authForm.lastName,
username: authForm.username || authForm.firstName,
}
}
});
if (error) {
setAuthError(error.message);
} else if (data?.user) {
await supabase.from('profiles').upsert({
id: data.user.id,
email: authForm.email,
username: authForm.username || ${authForm.firstName} ${authForm.lastName},
portfolio_visibility: 'private'
});
setAuthSuccess('Compte créé ! Vous pouvez maintenant vous connecter.');
setAuthMode('login');
}
}
}
function handleProposeFromCatalog(stock) {
setNewProp({
ticker: stock.ticker,
name: stock.name,
envelope: stock.envelope,
action_type: 'Achat',
horizon: 'Long terme (> 2 ans)',
thesis_bull: Croissance CA 3 ans : ${stock.cagr3y} | PER : ${stock.per}. ,
risks_bear: Profil de risque : ${stock.risk}. 
});
setSelectedStockModal(null);
setActiveTab('votes');
}
function handleAddSubscriberGem(e) {
e.preventDefault();
if (!newGem.ticker || !newGem.name) return;
const item = {
...newGem,
ticker: newGem.ticker.toUpperCase(),
cagr3y: 'À suivre',
per: 'N/A',
div: 'N/A',
risk: 'Communauté',
trend: [100, 105, 110, 115]
};
const updated = [...subscriberGems, item];
setSubscriberGems(updated);
localStorage.setItem('cc_subscriber_gems', JSON.stringify(updated));
setNewGem({ ticker: '', name: '', country: 'France', envelope: 'PEA' });
}
async function handleCreateProposal(e) {
e.preventDefault();
if (!newProp.ticker || !newProp.thesis_bull) return;
const authorLabel = session.user.user_metadata?.username || session.user.email.split('@')[0];
const { error } = await supabase.from('proposals').insert([{
...newProp,
ticker: newProp.ticker.toUpperCase(),
author_name: authorLabel,
}]);
if (!error) {
setNewProp({
ticker: '', name: '', envelope: 'PEA', action_type: 'Achat',
horizon: 'Long terme (> 2 ans)', thesis_bull: '', risks_bear: ''
});
fetchAllData(session.user.id);
}
}
async function handleVote(proposalId, voteValue) {
await supabase.from('proposal_votes').upsert({
proposal_id: proposalId,
user_id: session.user.id,
vote_value: voteValue,
}, { onConflict: 'proposal_id,user_id' });
fetchAllData(session.user.id);
}
async function handleExecuteProposal(prop) {
const price = Number(prompt(Cours d'exécution (€) pour ${prop.name} (${prop.ticker}) :, '100'));
const qty = Number(prompt(Quantité de titres à intégrer au Portefeuille Consensus :, '50'));
if (!price || !qty) return;
const existing = holdings.find((h) => h.ticker === prop.ticker);
if (existing) {
await supabase.from('consensus_holdings').update({
quantity: Number(existing.quantity) + qty,
current_price: price
}).eq('id', existing.id);
} else {
await supabase.from('consensus_holdings').insert([{
ticker: prop.ticker,
name: prop.name,
sector: 'Sélection Consensus',
envelope: prop.envelope,
quantity: qty,
avg_price: price,
current_price: price
}]);
}
await supabase.from('proposals').update({ status: 'executed' }).eq('id', prop.id);
fetchAllData(session.user.id);
setActiveTab('consensus');
}
async function handleAddPersonal(e) {
e.preventDefault();
await supabase.from('personal_holdings').insert([{
user_id: session.user.id,
ticker: newPersonal.ticker.toUpperCase(),
name: newPersonal.name,
envelope: newPersonal.envelope,
quantity: Number(newPersonal.quantity),
avg_price: Number(newPersonal.avg_price),
current_price: Number(newPersonal.current_price || newPersonal.avg_price),
}]);
setNewPersonal({ ticker: '', name: '', envelope: 'PEA', quantity: '', avg_price: '', current_price: '' });
fetchAllData(session.user.id);
}
async function handleVisibilityChange(newVis) {
setVisibility(newVis);
await supabase.from('profiles').upsert({
id: session.user.id,
email: session.user.email,
username: session.user.user_metadata?.username || session.user.email.split('@')[0],
portfolio_visibility: newVis,
});
fetchAllData(session.user.id);
}
if (loading) {
return Connexion sécurisée au club...;
}
// ÉCRAN DE CONNEXION / INSCRIPTION
if (!session) {
return (





Consensus Club
Intelligence collective & gestion de portefeuille
<button
onClick={() => { setAuthMode('login'); setAuthError(''); }}
className={py-2 rounded-md font-medium flex items-center justify-center gap-1.5 transition ${ authMode === 'login' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white' }}
>
 Se connecter

<button
onClick={() => { setAuthMode('register'); setAuthError(''); }}
className={py-2 rounded-md font-medium flex items-center justify-center gap-1.5 transition ${ authMode === 'register' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white' }}
>
 Créer un compte

{authMode === 'register' && (
<>

Prénom
<input
required
value={authForm.firstName}
onChange={(e) => setAuthForm({ ...authForm, firstName: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg outline-none focus:border-blue-500"
/>

Nom
<input
required
value={authForm.lastName}
onChange={(e) => setAuthForm({ ...authForm, lastName: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg outline-none focus:border-blue-500"
/>


Pseudo affiché dans le club
<input
required
placeholder="ex: AlphaTrader"
value={authForm.username}
onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg outline-none focus:border-blue-500"
/>

Code d'invitation privé
<input
required
placeholder="Code fourni par le fondateur"
value={authForm.inviteCode}
onChange={(e) => setAuthForm({ ...authForm, inviteCode: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-sky-800 rounded-lg outline-none focus:border-sky-500"
/>

</>
)}
Email
<input
type="email"
required
value={authForm.email}
onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg outline-none focus:border-blue-500"
/>

Mot de passe (6 caractères min.)
<input
type="password"
required
minLength={6}
value={authForm.password}
onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg outline-none focus:border-blue-500"
/>
{authError && {authError}}
{authSuccess && {authSuccess}}
{authMode === 'login' ? 'Accéder au club' : 'Valider mon inscription'}




);
}
// PRÉPARATION DES DONNÉES DU CATALOGUE 13 SECTEURS
const allSectors = SECTORS_DATA.map((sec) =>
sec.id === 'community' ? { ...sec, stocks: subscriberGems } : sec
);
const currentSectorObj = allSectors.find((s) => s.id === selectedSector) || allSectors[0];
const filteredStocks = (searchQuery.trim()
? allSectors.flatMap((s) => s.stocks.map((st) => ({ ...st, sectorName: s.name })))
: currentSectorObj.stocks.map((st) => ({ ...st, sectorName: currentSectorObj.name }))
).filter((st) => {
const matchesSearch =
st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
st.ticker.toLowerCase().includes(searchQuery.toLowerCase());
const matchesEnv = envelopeFilter === 'ALL' || st.envelope === envelopeFilter;
return matchesSearch && matchesEnv;
});
// CALCULS PORTEFEUILLE CONSENSUS
const totalValue = holdings.reduce((acc, h) => acc + Number(h.quantity) * Number(h.current_price), 0);
const totalCost = holdings.reduce((acc, h) => acc + Number(h.quantity) * Number(h.avg_price), 0);
const totalPerf = totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0;
return (

{/* HEADER */}
CC

Consensus Club

Membre : @{session.user.user_metadata?.username || session.user.email.split('@')[0]}


{/* NAVIGATION À 4 ONGLETS */}

<button
onClick={() => setActiveTab('consensus')}
className={flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${ activeTab === 'consensus' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white' }}
>
 Portefeuille Consensus
<button
onClick={() => setActiveTab('sectors')}
className={flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${ activeTab === 'sectors' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white' }}
>
 13 Secteurs & Analyses
<button
onClick={() => setActiveTab('votes')}
className={flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${ activeTab === 'votes' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white' }}
>
 Challenge & Votes ({proposals.length})
<button
onClick={() => setActiveTab('personal')}
className={flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${ activeTab === 'personal' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white' }}
>
 Mon Portefeuille (RGPD)

<button
onClick={() => supabase.auth.signOut()}
className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition"
>
 Déconnexion

{/* CONTENU PRINCIPAL /}

{/ ONGLET 1 : PORTEFEUILLE CONSENSUS */}
{activeTab === 'consensus' && (



Valorisation Portefeuille Consensus
<p className="text-2xl font-bold text-white mt-1">
{totalValue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}



Performance Globale
= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
{totalPerf >= 0 ? '+' : ''}{totalPerf.toFixed(2)} %
Répartition PEA / CTO
{holdings.filter((h) => h.envelope === 'PEA').length} PEA / {holdings.filter((h) => h.envelope === 'CTO').length} CTO
Lignes actives du Portefeuille Modèle
Cliquez sur une ligne pour ouvrir sa fiche historique

{holdings.map((h) => {
const lineVal = Number(h.quantity) * Number(h.current_price);
const weight = totalValue > 0 ? (lineVal / totalValue) * 100 : 0;
const perf = ((Number(h.current_price) - Number(h.avg_price)) / Number(h.avg_price)) * 100;
const catalogMatch = allSectors.flatMap((s) => s.stocks).find((st) => st.ticker === h.ticker);
return (
setSelectedStockModal(catalogMatch || {
ticker: h.ticker, name: h.name, country: 'Marché International',
envelope: h.envelope, cagr3y: 'N/A', per: 'N/A', div: 'N/A', risk: 'Modéré',
trend: [Number(h.avg_price) * 0.9, Number(h.avg_price), Number(h.current_price) * 0.98, Number(h.current_price)]
})}
className="hover:bg-slate-800/60 cursor-pointer transition"
>
);
})}

Valeur	Ticker	Enveloppe	Qté	PRU	Cours	Poids	+/- Value
{h.name}	{h.ticker}		{h.quantity}	{Number(h.avg_price).toFixed(2)} €	{Number(h.current_price).toFixed(2)} €	{weight.toFixed(1)} %	= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
{perf >= 0 ? '+' : ''}{perf.toFixed(2)} %

)}
{/* ONGLET 2 : CATALOGUE DES 13 SECTEURS & HISTORIQUES /}
{activeTab === 'sectors' && (

{/ Barre de recherche & filtres */}



<input
type="text"
placeholder="Rechercher parmi les 130 valeurs (nom ou ticker)..."
value={searchQuery}
onChange={(e) => setSearchQuery(e.target.value)}
className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs outline-none focus:border-sky-500"
/>
<button
onClick={() => setEnvelopeFilter('ALL')}
className={px-3 py-1.5 rounded-lg font-medium border ${ envelopeFilter === 'ALL' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400' }}
>
Toutes

<button
onClick={() => setEnvelopeFilter('PEA')}
className={px-3 py-1.5 rounded-lg font-medium border ${ envelopeFilter === 'PEA' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400' }}
>
Éligibles PEA

<button
onClick={() => setEnvelopeFilter('CTO')}
className={px-3 py-1.5 rounded-lg font-medium border ${ envelopeFilter === 'CTO' ? 'bg-sky-600 border-sky-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400' }}
>
Leaders Mondiaux (CTO)


{/* Menu latéral des 13 secteurs en camaïeu de bleu */}

{allSectors.map((sec) => (
<button
key={sec.id}
onClick={() => { setSelectedSector(sec.id); setSearchQuery(''); }}
className={w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-medium transition flex items-center justify-between ${sec.color} ${ selectedSector === sec.id && !searchQuery ? 'ring-2 ring-sky-400 text-white' : 'text-slate-300 hover:text-white opacity-85 hover:opacity-100' }}
>
{sec.name}
<span className={text-[10px] px-1.5 py-0.5 rounded ${sec.badge}}>
{sec.stocks.length}


))}
{/* Tableau des valeurs du secteur sélectionné */}

{selectedSector === 'community' && !searchQuery && (

<input
placeholder="Ticker (ex: ALESK)"
required
value={newGem.ticker}
onChange={(e) => setNewGem({ ...newGem, ticker: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>
<input
placeholder="Nom société"
required
value={newGem.name}
onChange={(e) => setNewGem({ ...newGem, name: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>
<input
placeholder="Pays"
value={newGem.country}
onChange={(e) => setNewGem({ ...newGem, country: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>
<select
value={newGem.envelope}
onChange={(e) => setNewGem({ ...newGem, envelope: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
>
PEA
CTO


+ Ajouter pépite


)}
{searchQuery ? Résultats de recherche (${filteredStocks.length}) : currentSectorObj.name}

Cliquez sur une valeur pour voir son historique
{filteredStocks.map((st, idx) => (
setSelectedStockModal(st)}
className="hover:bg-slate-800/60 cursor-pointer transition"
>
))}
{filteredStocks.length === 0 && (
)}

Entreprise	Ticker	Enveloppe	CA 3 ans	PER	Actions
	{st.ticker}		{st.cagr3y}	{st.per}	
Aucune valeur dans cette section pour le moment.

)}
{/* ONGLET 3 : CHALLENGE & VOTES */}
{activeTab === 'votes' && (



 Proposer une valeur au cycle



<input
placeholder="Ticker (ex: AIR)"
required
value={newProp.ticker}
onChange={(e) => setNewProp({ ...newProp, ticker: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>
<select
value={newProp.envelope}
onChange={(e) => setNewProp({ ...newProp, envelope: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
>
Éligible PEA
International (CTO)


<input
placeholder="Nom de la société (ex: Airbus)"
required
value={newProp.name}
onChange={(e) => setNewProp({ ...newProp, name: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>

<select
value={newProp.action_type}
onChange={(e) => setNewProp({ ...newProp, action_type: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
>
Achat (Nouvelle ligne)
Renforcement
Vente / Allègement

<select
value={newProp.horizon}
onChange={(e) => setNewProp({ ...newProp, horizon: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
>
Court terme
Moyen terme
Long terme


<textarea
rows={3}
required
placeholder="Arguments POUR (Bull) : catalyseurs, croissance, valorisation..."
value={newProp.thesis_bull}
onChange={(e) => setNewProp({ ...newProp, thesis_bull: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-emerald-900/60 rounded-lg"
/>
<textarea
rows={2}
required
placeholder="Arguments CONTRE (Bear) : risques identifiés..."
value={newProp.risks_bear}
onChange={(e) => setNewProp({ ...newProp, risks_bear: e.target.value })}
className="w-full px-3 py-2 bg-slate-950 border border-rose-900/60 rounded-lg"
/>

Soumettre au vote du club


{proposals.length === 0 ? (

Aucune proposition soumise pour ce cycle. Sélectionnez une valeur dans l'onglet 13 Secteurs & Analyses ou utilisez le formulaire à gauche.

) : (
proposals.map((p) => {
const propVotes = votes.filter((v) => v.proposal_id === p.id);
const score = propVotes.reduce((sum, v) => sum + v.vote_value, 0);
const myVote = propVotes.find((v) => v.user_id === session.user.id)?.vote_value;
return (




{p.name}
{p.ticker}
{p.envelope}
{p.action_type}
Proposé par @{p.author_name} • Horizon : {p.horizon}
Score Consensus
<span className={text-lg font-bold ${score >= 0 ? 'text-emerald-400' : 'text-rose-400'}}>
{score > 0 ? +${score} : score} pt(s)


Thèse Bull (Pour)
{p.thesis_bull}
Risques Bear (Contre)
{p.risks_bear}
<button
onClick={() => handleVote(p.id, 1)}
className={flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${ myVote === 1 ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300' }}
>
 Pour (+1)

<button
onClick={() => handleVote(p.id, 0)}
className={flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${ myVote === 0 ? 'bg-slate-700 border-slate-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300' }}
>
 Neutre (0)

<button
onClick={() => handleVote(p.id, -1)}
className={flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${ myVote === -1 ? 'bg-rose-600 border-rose-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300' }}
>
 Contre (-1)

{p.status === 'executed' ? (

 Intégré au Consensus

) : (
<button
onClick={() => handleExecuteProposal(p)}
className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition"
>
Valider & Intégrer au portefeuille

)}


);
})
)}


)}
{/* ONGLET 4 : PORTEFEUILLE PERSONNEL & PARTAGE RGPD */}
{activeTab === 'personal' && (



Paramètre de confidentialité RGPD
Contrôlez explicitement ce que les membres du club peuvent voir de votre portefeuille.
<button
onClick={() => handleVisibilityChange('private')}
className={flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${ visibility === 'private' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400' }}
>
 Privé (Moi uniquement)

<button
onClick={() => handleVisibilityChange('percent_only')}
className={flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${ visibility === 'percent_only' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400' }}
>
 Pourcentages uniquement

<button
onClick={() => handleVisibilityChange('public')}
className={flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${ visibility === 'public' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400' }}
>
 Public complet


<input
placeholder="Ticker (ex: MC)"
required
value={newPersonal.ticker}
onChange={(e) => setNewPersonal({ ...newPersonal, ticker: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>
<input
placeholder="Société (ex: LVMH)"
required
value={newPersonal.name}
onChange={(e) => setNewPersonal({ ...newPersonal, name: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>
<select
value={newPersonal.envelope}
onChange={(e) => setNewPersonal({ ...newPersonal, envelope: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
>
PEA
CTO

<input
type="number"
step="any"
placeholder="Quantité"
required
value={newPersonal.quantity}
onChange={(e) => setNewPersonal({ ...newPersonal, quantity: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>
<input
type="number"
step="any"
placeholder="PRU (€)"
required
value={newPersonal.avg_price}
onChange={(e) => setNewPersonal({ ...newPersonal, avg_price: e.target.value })}
className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
/>

+ Ajouter ligne

Vos lignes enregistrées

Statut : {visibility === 'private' ? 'Masqué aux membres' : visibility === 'percent_only' ? 'Pondérations % visibles' : 'Totalement visible'}

{personalHoldings.map((item) => (
))}
{personalHoldings.length === 0 && (
)}

Valeur	Enveloppe	Quantité	PRU	Valorisation
{item.name} ({item.ticker})
	{item.envelope}	{item.quantity}	{Number(item.avg_price).toFixed(2)} €	{(Number(item.quantity) * Number(item.current_price)).toFixed(2)} €
Aucune ligne personnelle enregistrée pour le moment.

{/* Portefeuilles partagés par les autres membres consentants */}
{sharedPortfolios.length > 0 && (

Portefeuilles partagés par les membres (Consentement actif)

{sharedPortfolios.map((sp) => {
const memberTotal = sp.items.reduce((s, it) => s + Number(it.quantity) * Number(it.current_price), 0);
return (


@{sp.username}

{sp.portfolio_visibility === 'percent_only' ? 'Pondérations % uniquement' : 'Public complet'}


{sp.items.length === 0 ? (
Aucune ligne renseignée.
) : (
sp.items.map((it) => {
const w = memberTotal > 0 ? ((Number(it.quantity) * Number(it.current_price)) / memberTotal) * 100 : 0;
return (

{it.name} ({it.ticker})

{w.toFixed(1)} % {sp.portfolio_visibility === 'public' ? (${(Number(it.quantity) * Number(it.current_price)).toFixed(0)} €) : ''}


);
})
)}

);
})}


)}

)}
{/* FENÊTRE MODALE : HISTORIQUE & FONDAMENTAUX D'UNE VALEUR */}
{selectedStockModal && (





{selectedStockModal.name}

{selectedStockModal.ticker}


{selectedStockModal.envelope}

{selectedStockModal.country}
<button
onClick={() => setSelectedStockModal(null)}
className="text-slate-400 hover:text-white p-1"
>


{/* Indicateurs clés */}


CA 3 ans
{selectedStockModal.cagr3y}


PER est.
{selectedStockModal.per}


Dividende
{selectedStockModal.div}


Risque
{selectedStockModal.risk}

{/* Graphique d'évolution historique 3 ans */}



 Trajectoire historique (4 points annuels)

2023 → 2026


{selectedStockModal.trend.map((val, i) => {
const max = Math.max(...selectedStockModal.trend);
const heightPct = max > 0 ? Math.max(20, Math.round((val / max) * 100)) : 50;
const labels = ['2023', '2024', '2025', '2026'];
return (

{val}
<div
style={{ height: ${heightPct}% }}
className="w-full bg-gradient-to-t from-blue-700 to-sky-400 rounded-t-md transition-all"
/>
{labels[i]}

);
})}

{/* Historique des votes passés du club sur cette valeur */}

Historique dans le club :
{proposals.filter((p) => p.ticker === selectedStockModal.ticker).length === 0 ? (
Aucune proposition passée enregistrée sur ce titre.
) : (
proposals
.filter((p) => p.ticker === selectedStockModal.ticker)
.map((p) => (

{p.action_type} par @{p.author_name}
{p.status === 'executed' ? 'Intégré au portefeuille' : 'En cours de vote'}

))
)}
{/* Boutons d'action */}

<a
href={https://tradingview.com{selectedStockModal.ticker}/}
target="_blank"
rel="noopener noreferrer"
className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-400 transition"
>
Graphique temps réel TradingView 
<button
onClick={() => handleProposeFromCatalog(selectedStockModal)}
className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition"
>
Proposer au vote du club




)}
Consensus Club — Espace privé de recherche collaborative. Aucun conseil en investissement financier (CIF).


);
}
