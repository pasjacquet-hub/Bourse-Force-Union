'use client';

import { useState, useEffect } from 'react';
import {
  Lock, TrendingUp, Vote, Shield, PlusCircle, CheckCircle2,
  Eye, EyeOff, Percent, LogOut, ThumbsUp, ThumbsDown, MinusCircle, RotateCcw, Trash2
} from 'lucide-react';

// DEFINISSEZ VOTRE CODE SECRET ICI :
const ACCESS_CODE = 'boursemjkjuveN129*';

const INITIAL_HOLDINGS = [
  { id: '1', ticker: 'ASML', name: 'ASML Holding', sector: 'Technologie & IA', envelope: 'PEA', quantity: 25, avg_price: 740.00, current_price: 815.00 },
  { id: '2', ticker: 'SU', name: 'Schneider Electric', sector: 'Industrie & Électrification', envelope: 'PEA', quantity: 80, avg_price: 215.00, current_price: 242.00 },
  { id: '3', ticker: 'SAF', name: 'Safran', sector: 'Défense & Aéronautique', envelope: 'PEA', quantity: 90, avg_price: 198.00, current_price: 224.00 },
  { id: '4', ticker: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technologie & IA', envelope: 'CTO', quantity: 150, avg_price: 118.00, current_price: 142.00 },
  { id: '5', ticker: 'LLY', name: 'Eli Lilly', sector: 'Santé & Pharmacie', envelope: 'CTO', quantity: 20, avg_price: 790.00, current_price: 845.00 },
  { id: '6', ticker: 'WAVE', name: 'Wavestone', sector: 'Conseil & Cybersécurité', envelope: 'PEA', quantity: 220, avg_price: 48.50, current_price: 54.00 },
];

const INITIAL_PROPOSALS = [
  {
    id: 'p1',
    author_name: 'Fondateur',
    ticker: 'KOG',
    name: 'Kongsberg Gruppen',
    envelope: 'PEA',
    action_type: 'Achat',
    horizon: 'Long terme (> 2 ans)',
    thesis_bull: 'Carnet de commandes défense historique, leader des missiles navals et drones sous-marins autonomes (HUGIN), forte visibilité des marges.',
    risks_bear: 'Valorisation exigeante après la hausse récente et dépendance aux budgets militaires européens.',
    votes_for: 4,
    votes_neutral: 1,
    votes_against: 0,
    my_vote: null,
    executed: false,
  }
];

export default function ConsensusClubAutonomous() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [hydrated, setHydrated] = useState(false);

  const [activeTab, setActiveTab] = useState('consensus');
  const [holdings, setHoldings] = useState(INITIAL_HOLDINGS);
  const [proposals, setProposals] = useState(INITIAL_PROPOSALS);
  const [personalHoldings, setPersonalHoldings] = useState([]);
  const [visibility, setVisibility] = useState('private');

  const [newProp, setNewProp] = useState({
    ticker: '', name: '', envelope: 'PEA', action_type: 'Achat',
    horizon: 'Long terme (> 2 ans)', thesis_bull: '', risks_bear: ''
  });
  const [newPersonal, setNewPersonal] = useState({
    ticker: '', name: '', envelope: 'PEA', quantity: '', avg_price: '', current_price: ''
  });

  useEffect(() => {
    const savedAuth = sessionStorage.getItem('cc_unlocked');
    if (savedAuth === 'true') setIsUnlocked(true);

    const savedHoldings = localStorage.getItem('cc_holdings');
    const savedProposals = localStorage.getItem('cc_proposals');
    const savedPersonal = localStorage.getItem('cc_personal');
    const savedVisibility = localStorage.getItem('cc_visibility');

    if (savedHoldings) setHoldings(JSON.parse(savedHoldings));
    if (savedProposals) setProposals(JSON.parse(savedProposals));
    if (savedPersonal) setPersonalHoldings(JSON.parse(savedPersonal));
    if (savedVisibility) setVisibility(savedVisibility);

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('cc_holdings', JSON.stringify(holdings));
    localStorage.setItem('cc_proposals', JSON.stringify(proposals));
    localStorage.setItem('cc_personal', JSON.stringify(personalHoldings));
    localStorage.setItem('cc_visibility', visibility);
  }, [holdings, proposals, personalHoldings, visibility, hydrated]);

  function handleUnlock(e) {
    e.preventDefault();
    if (passInput === ACCESS_CODE) {
      setIsUnlocked(true);
      sessionStorage.setItem('cc_unlocked', 'true');
      setAuthError('');
    } else {
      setAuthError('Code d’accès incorrect.');
    }
  }

  function handleLock() {
    setIsUnlocked(false);
    sessionStorage.removeItem('cc_unlocked');
    setPassInput('');
  }

  function handleResetDemo() {
    if (confirm('Réinitialiser toutes les données locales avec les valeurs de départ ?')) {
      setHoldings(INITIAL_HOLDINGS);
      setProposals(INITIAL_PROPOSALS);
      setPersonalHoldings([]);
      setVisibility('private');
    }
  }

  function handleCreateProposal(e) {
    e.preventDefault();
    if (!newProp.ticker || !newProp.thesis_bull) return;
    const item = {
      id: Date.now().toString(),
      author_name: 'Vous (Admin)',
      ...newProp,
      ticker: newProp.ticker.toUpperCase(),
      votes_for: 1,
      votes_neutral: 0,
      votes_against: 0,
      my_vote: 1,
      executed: false,
    };
    setProposals([item, ...proposals]);
    setNewProp({
      ticker: '', name: '', envelope: 'PEA', action_type: 'Achat',
      horizon: 'Long terme (> 2 ans)', thesis_bull: '', risks_bear: ''
    });
  }

  function handleVote(id, val) {
    setProposals(proposals.map((p) => {
      if (p.id !== id) return p;
      let { votes_for, votes_neutral, votes_against, my_vote } = p;
      if (my_vote === 1) votes_for--;
      if (my_vote === 0) votes_neutral--;
      if (my_vote === -1) votes_against--;

      if (val === 1) votes_for++;
      if (val === 0) votes_neutral++;
      if (val === -1) votes_against++;

      return { ...p, votes_for, votes_neutral, votes_against, my_vote: val };
    }));
  }

  function handleExecuteProposal(prop) {
    const priceStr = prompt(`Cours d'exécution (€) pour intégrer ${prop.name} (${prop.ticker}) au Portefeuille Consensus :`, '100');
    const qtyStr = prompt(`Quantité de titres à intégrer :`, '50');
    const price = Number(priceStr);
    const qty = Number(qtyStr);
    if (!price || !qty) return;

    const existing = holdings.find((h) => h.ticker === prop.ticker);
    if (existing) {
      setHoldings(holdings.map((h) => h.ticker === prop.ticker
        ? { ...h, quantity: Number(h.quantity) + qty, current_price: price }
        : h
      ));
    } else {
      setHoldings([...holdings, {
        id: Date.now().toString(),
        ticker: prop.ticker,
        name: prop.name,
        sector: 'Sélection Consensus',
        envelope: prop.envelope,
        quantity: qty,
        avg_price: price,
        current_price: price,
      }]);
    }

    setProposals(proposals.map((p) => p.id === prop.id ? { ...p, executed: true } : p));
    setActiveTab('consensus');
  }

  function handleAddPersonal(e) {
    e.preventDefault();
    const item = {
      id: Date.now().toString(),
      ticker: newPersonal.ticker.toUpperCase(),
      name: newPersonal.name,
      envelope: newPersonal.envelope,
      quantity: Number(newPersonal.quantity),
      avg_price: Number(newPersonal.avg_price),
      current_price: Number(newPersonal.current_price || newPersonal.avg_price),
    };
    setPersonalHoldings([...personalHoldings, item]);
    setNewPersonal({ ticker: '', name: '', envelope: 'PEA', quantity: '', avg_price: '', current_price: '' });
  }

  if (!hydrated) return null;

  if (!isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <div className="w-full max-w-md bg-slate-900 border border-blue-900/60 rounded-xl p-8 shadow-2xl">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-600/20 text-blue-400 mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-center text-white mb-1">Consensus Club</h1>
          <p className="text-xs text-center text-slate-400 mb-6">Espace privé personnel — Sauvegarde locale</p>
          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Code d&apos;accès secret</label>
              <input
                type="password"
                required
                placeholder="Entrez votre code..."
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none"
              />
            </div>
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-sm transition"
            >
              Déverrouiller mon espace
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalValue = holdings.reduce((acc, h) => acc + Number(h.quantity) * Number(h.current_price), 0);
  const totalCost = holdings.reduce((acc, h) => acc + Number(h.quantity) * Number(h.avg_price), 0);
  const totalPerf = totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 border-b border-blue-900/50 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">CC</div>
          <div>
            <h1 className="font-bold text-white text-base">Consensus Club</h1>
            <span className="text-xs text-sky-400">Mode Privé Autonome (Sauvegarde Navigateur)</span>
          </div>
        </div>

        <nav className="flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab('consensus')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === 'consensus' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Portefeuille Consensus
          </button>
          <button
            onClick={() => setActiveTab('votes')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === 'votes' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Vote className="w-4 h-4" /> Challenge &amp; Votes ({proposals.length})
          </button>
          <button
            onClick={() => setActiveTab('personal')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === 'personal' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4" /> Mon Portefeuille (RGPD)
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={handleResetDemo}
            title="Réinitialiser les données"
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-amber-400 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            onClick={handleLock}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition"
          >
            <LogOut className="w-4 h-4" /> Verrouiller
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        {activeTab === 'consensus' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-5">
                <span className="text-xs text-slate-400">Valorisation Portefeuille Consensus</span>
                <p className="text-2xl font-bold text-white mt-1">
                  {totalValue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                </p>
              </div>
              <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-5">
                <span className="text-xs text-slate-400">Performance Globale</span>
                <p className={`text-2xl font-bold mt-1 ${totalPerf >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {totalPerf >= 0 ? '+' : ''}{totalPerf.toFixed(2)} %
                </p>
              </div>
              <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-5">
                <span className="text-xs text-slate-400">Répartition PEA / CTO</span>
                <p className="text-2xl font-bold text-sky-400 mt-1">
                  {holdings.filter((h) => h.envelope === 'PEA').length} PEA / {holdings.filter((h) => h.envelope === 'CTO').length} CTO
                </p>
              </div>
            </div>

            <div className="bg-slate-900 border border-blue-900/50 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <h2 className="font-semibold text-white text-sm">Positions actives du Portefeuille Modèle</h2>
                <span className="text-xs text-slate-400">Cliquez sur un cours pour le mettre à jour</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-blue-950/60 text-slate-300 uppercase">
                    <tr>
                      <th className="px-4 py-3">Valeur</th>
                      <th className="px-4 py-3">Ticker</th>
                      <th className="px-4 py-3">Enveloppe</th>
                      <th className="px-4 py-3 text-right">Qté</th>
                      <th className="px-4 py-3 text-right">PRU</th>
                      <th className="px-4 py-3 text-right">Cours</th>
                      <th className="px-4 py-3 text-right">Poids</th>
                      <th className="px-4 py-3 text-right">+/- Value</th>
                      <th className="px-4 py-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {holdings.map((h) => {
                      const lineVal = Number(h.quantity) * Number(h.current_price);
                      const weight = totalValue > 0 ? (lineVal / totalValue) * 100 : 0;
                      const perf = ((Number(h.current_price) - Number(h.avg_price)) / Number(h.avg_price)) * 100;
                      return (
                        <tr key={h.id} className="hover:bg-slate-800/40">
                          <td className="px-4 py-3 font-medium text-white">{h.name}</td>
                          <td className="px-4 py-3 font-mono text-sky-400">{h.ticker}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              h.envelope === 'PEA' ? 'bg-blue-500/20 text-blue-300' : 'bg-sky-500/20 text-sky-300'
                            }`}>
                              {h.envelope}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">{h.quantity}</td>
                          <td className="px-4 py-3 text-right">{Number(h.avg_price).toFixed(2)} €</td>
                          <td
                            onClick={() => {
                              const np = prompt(`Nouveau cours pour ${h.name} (€) :`, h.current_price);
                              if (np && !isNaN(Number(np))) {
                                setHoldings(holdings.map((item) => item.id === h.id ? { ...item, current_price: Number(np) } : item));
                              }
                            }}
                            className="px-4 py-3 text-right font-medium text-white cursor-pointer underline decoration-dotted decoration-slate-500 hover:text-sky-400"
                          >
                            {Number(h.current_price).toFixed(2)} €
                          </td>
                          <td className="px-4 py-3 text-right">{weight.toFixed(1)} %</td>
                          <td className={`px-4 py-3 text-right font-semibold ${perf >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {perf >= 0 ? '+' : ''}{perf.toFixed(2)} %
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => setHoldings(holdings.filter((item) => item.id !== h.id))}
                              className="text-slate-500 hover:text-rose-400 transition"
                              title="Supprimer la ligne"
                            >
                              <Trash2 className="w-3.5 h-3.5 inline" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'votes' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 h-fit">
              <h2 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-sky-400" /> Proposer une valeur au cycle
              </h2>
              <form onSubmit={handleCreateProposal} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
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
                    <option value="PEA">Éligible PEA</option>
                    <option value="CTO">International (CTO)</option>
                  </select>
                </div>
                <input
                  placeholder="Nom de la société (ex: Airbus)"
                  required
                  value={newProp.name}
                  onChange={(e) => setNewProp({ ...newProp, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newProp.action_type}
                    onChange={(e) => setNewProp({ ...newProp, action_type: e.target.value })}
                    className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
                  >
                    <option value="Achat">Achat (Nouvelle ligne)</option>
                    <option value="Renforcement">Renforcement</option>
                    <option value="Vente">Vente / Allègement</option>
                  </select>
                  <select
                    value={newProp.horizon}
                    onChange={(e) => setNewProp({ ...newProp, horizon: e.target.value })}
                    className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg"
                  >
                    <option value="Court terme (< 6 mois)">Court terme</option>
                    <option value="Moyen terme (6-24 mois)">Moyen terme</option>
                    <option value="Long terme (> 2 ans)">Long terme</option>
                  </select>
                </div>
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
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition"
                >
                  Soumettre au vote du club
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              {proposals.map((p) => {
                const score = p.votes_for - p.votes_against;
                return (
                  <div key={p.id} className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-base">{p.name}</span>
                          <span className="font-mono text-xs bg-slate-800 px-2 py-0.5 rounded text-sky-400">{p.ticker}</span>
                          <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded">{p.envelope}</span>
                          <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">{p.action_type}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          Proposé par <strong className="text-slate-200">{p.author_name}</strong> • Horizon : {p.horizon}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-slate-400 block">Score Consensus</span>
                        <span className={`text-lg font-bold ${score >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {score > 0 ? `+${score}` : score} pt(s)
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="bg-emerald-950/30 border border-emerald-900/50 rounded-lg p-3">
                        <span className="font-semibold text-emerald-400 block mb-1">Thèse Bull (Pour)</span>
                        <p className="text-slate-300">{p.thesis_bull}</p>
                      </div>
                      <div className="bg-rose-950/30 border border-rose-900/50 rounded-lg p-3">
                        <span className="font-semibold text-rose-400 block mb-1">Risques Bear (Contre)</span>
                        <p className="text-slate-300">{p.risks_bear}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleVote(p.id, 1)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                            p.my_vote === 1 ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" /> Pour ({p.votes_for})
                        </button>
                        <button
                          onClick={() => handleVote(p.id, 0)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                            p.my_vote === 0 ? 'bg-slate-700 border-slate-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300'
                          }`}
                        >
                          <MinusCircle className="w-3.5 h-3.5" /> Neutre ({p.votes_neutral})
                        </button>
                        <button
                          onClick={() => handleVote(p.id, -1)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                            p.my_vote === -1 ? 'bg-rose-600 border-rose-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300'
                          }`}
                        >
                          <ThumbsDown className="w-3.5 h-3.5" /> Contre ({p.votes_against})
                        </button>
                      </div>

                      {p.executed ? (
                        <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-4 h-4" /> Intégré au Consensus
                        </span>
                      ) : (
                        <button
                          onClick={() => handleExecuteProposal(p)}
                          className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition"
                        >
                          Valider &amp; Intégrer au portefeuille
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'personal' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-white text-sm">Paramètre de confidentialité RGPD</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Contrôlez explicitement ce que les membres du club verront de votre portefeuille personnel.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setVisibility('private')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                    visibility === 'private' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" /> Privé (Moi uniquement)
                </button>
                <button
                  onClick={() => setVisibility('percent_only')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                    visibility === 'percent_only' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  <Percent className="w-3.5 h-3.5" /> Pourcentages uniquement
                </button>
                <button
                  onClick={() => setVisibility('public')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                    visibility === 'public' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Public complet
                </button>
              </div>
            </div>

            <form onSubmit={handleAddPersonal} className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 text-xs">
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
                <option value="PEA">PEA</option>
                <option value="CTO">CTO</option>
              </select>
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
              <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg py-2 transition">
                + Ajouter ligne
              </button>
            </form>

            <div className="bg-slate-900 border border-blue-900/50 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-semibold text-white text-sm">Vos lignes enregistrées</h3>
                <span className="text-xs text-sky-400">
                  Aperçu membres : {visibility === 'private' ? 'Masqué' : visibility === 'percent_only' ? 'Pondérations % uniquement' : 'Totalement visible'}
                </span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-blue-950/60 text-slate-300 uppercase">
                  <tr>
                    <th className="px-4 py-3">Valeur</th>
                    <th className="px-4 py-3">Enveloppe</th>
                    <th className="px-4 py-3 text-right">Quantité</th>
                    <th className="px-4 py-3 text-right">PRU</th>
                    <th className="px-4 py-3 text-right">Valorisation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {personalHoldings.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-white">{item.name} ({item.ticker})</td>
                      <td className="px-4 py-3">{item.envelope}</td>
                      <td className="px-4 py-3 text-right">{item.quantity}</td>
                      <td className="px-4 py-3 text-right">{Number(item.avg_price).toFixed(2)} €</td>
                      <td className="px-4 py-3 text-right font-semibold text-white">
                        {(Number(item.quantity) * Number(item.current_price)).toFixed(2)} €
                      </td>
                    </tr>
                  ))}
                  {personalHoldings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                        Aucune ligne personnelle enregistrée pour le moment.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500">
        Consensus Club — Espace privé de recherche collaborative. Aucun conseil en investissement financier (CIF).
      </footer>
    </div>
  );
}
