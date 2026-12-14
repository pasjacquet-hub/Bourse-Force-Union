'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SECTEURS } from '../data/secteurs';
import {
  Lock, TrendingUp, Vote, Shield, PlusCircle, CheckCircle2,
  Eye, EyeOff, Percent, LogOut, ThumbsUp, ThumbsDown, MinusCircle, Users, UserPlus, LogIn, Compass
} from 'lucide-react';

// Code d'invitation réservé aux bêta-testeurs du club :
const CLUB_INVITE_CODE = 'BETA-CLUB-2026';

export default function ConsensusClubSupabaseApp() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Onglet Connexion / Inscription
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [authMessage, setAuthMessage] = useState({ type: '', text: '' });

  // Navigation & Données Club
  const [activeTab, setActiveTab] = useState('consensus');
  const [holdings, setHoldings] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [votes, setVotes] = useState([]);
  const [personalHoldings, setPersonalHoldings] = useState([]);
  const [members, setMembers] = useState([]);
  const [sharedHoldings, setSharedHoldings] = useState([]);
  const [openSector, setOpenSector] = useState(null);

  // Formulaires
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

    return () => subscription.unsubscribe();
  }, []);

  async function fetchAllData(userId) {
    const [
      { data: profData },
      { data: hData },
      { data: pData },
      { data: vData },
      { data: persData },
      { data: allProfiles },
      { data: allSharedHoldings }
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('consensus_holdings').select('*').order('ticker'),
      supabase.from('proposals').select('*').order('created_at', { ascending: false }),
      supabase.from('proposal_votes').select('*'),
      supabase.from('personal_holdings').select('*').eq('user_id', userId),
      supabase.from('profiles').select('*').order('created_at'),
      supabase.from('personal_holdings').select('*')
    ]);

    if (profData) setProfile(profData);
    if (hData) setHoldings(hData);
    if (pData) setProposals(pData);
    if (vData) setVotes(vData);
    if (persData) setPersonalHoldings(persData);
    if (allProfiles) setMembers(allProfiles);
    if (allSharedHoldings) setSharedHoldings(allSharedHoldings);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthMessage({ type: '', text: '' });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthMessage({ type: 'error', text: 'Email ou mot de passe incorrect.' });
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setAuthMessage({ type: '', text: '' });

    if (inviteCode.trim() !== CLUB_INVITE_CODE) {
      setAuthMessage({ type: 'error', text: 'Code d’invitation du club invalide.' });
      return;
    }
    if (username.trim().length < 3) {
      setAuthMessage({ type: 'error', text: 'Le pseudo doit contenir au moins 3 caractères.' });
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          username: username.trim(),
        }
      }
    });

    if (error) {
      setAuthMessage({ type: 'error', text: error.message });
    } else if (data?.session) {
      setSession(data.session);
    } else {
      setAuthMessage({
        type: 'success',
        text: 'Compte créé ! Vérifiez votre boîte mail pour confirmer ou connectez-vous directement.'
      });
      setAuthMode('login');
    }
  }

  async function handleCreateProposal(e) {
    e.preventDefault();
    if (!newProp.ticker || !newProp.thesis_bull) return;
    const authorLabel = profile?.username || session.user.email.split('@')[0];

    const { error } = await supabase.from('proposals').insert([{
      ...newProp,
      ticker: newProp.ticker.toUpperCase(),
      author_id: session.user.id,
      author_username: authorLabel,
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
    const priceStr = prompt(`Cours d'exécution (€) pour intégrer ${prop.name} (${prop.ticker}) au Portefeuille Consensus :`, '100');
    const qtyStr = prompt(`Quantité de titres à intégrer :`, '50');
    const price = Number(priceStr);
    const qty = Number(qtyStr);
    if (!price || !qty) return;

    const existing = holdings.find((h) => h.ticker === prop.ticker);
    if (existing) {
      await supabase.from('consensus_holdings').update({
        quantity: Number(existing.quantity) + qty,
        current_price: price,
      }).eq('id', existing.id);
    } else {
      await supabase.from('consensus_holdings').insert([{
        ticker: prop.ticker,
        name: prop.name,
        sector: 'Sélection Consensus',
        envelope: prop.envelope,
        quantity: qty,
        avg_price: price,
        current_price: price,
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
    await supabase.from('profiles').update({ portfolio_visibility: newVis }).eq('id', session.user.id);
    fetchAllData(session.user.id);
  }

  function proposeFromSector(stock) {
    setNewProp((prev) => ({
      ...prev,
      ticker: stock.ticker,
      name: stock.nom,
      envelope: stock.enveloppe,
    }));
    setActiveTab('votes');
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sky-400">Connexion sécurisée au club...</div>;
  }

  // ============================================================================
  // ECRAN CONNEXION & INSCRIPTION BÊTA-TESTEURS
  // ============================================================================
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <div className="w-full max-w-md bg-slate-900 border border-blue-900/60 rounded-xl p-8 shadow-2xl">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-600/20 text-blue-400 mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-center text-white">Consensus Club</h1>
          <p className="text-xs text-center text-slate-400 mb-6">Cercle privé d&apos;intelligence collective boursière</p>

          {/* Sélecteur Connexion / Inscription */}
          <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 mb-6 text-xs">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthMessage({ type: '', text: '' }); }}
              className={`py-2 rounded-md font-medium flex items-center justify-center gap-1.5 transition ${
                authMode === 'login' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> Se connecter
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setAuthMessage({ type: '', text: '' }); }}
              className={`py-2 rounded-md font-medium flex items-center justify-center gap-1.5 transition ${
                authMode === 'register' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Créer un compte
            </button>
          </div>

          {authMode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Adresse Email</label>
                <input
                  type="email"
                  required
                  placeholder="membre@exemple.fr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-300 mb-1">Mot de passe</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none"
                />
              </div>
              {authMessage.text && (
                <p className={`text-xs ${authMessage.type === 'error' ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {authMessage.text}
                </p>
              )}
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-sm transition"
              >
                Accéder au club
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Prénom *</label>
                  <input
                    type="text"
                    required
                    placeholder="Jean"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Nom *</label>
                  <input
                    type="text"
                    required
                    placeholder="Dupont"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-300 mb-1">Pseudo affiché dans le club *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: AlphaTrader69"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-300 mb-1">Adresse Email *</label>
                <input
                  type="email"
                  required
                  placeholder="jean.dupont@email.fr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-300 mb-1">Mot de passe (6 caractères min.) *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-sky-400 mb-1">Code d&apos;invitation privé *</label>
                <input
                  type="text"
                  required
                  placeholder="Code fourni par le fondateur"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-blue-800 rounded-lg focus:border-sky-400 outline-none"
                />
              </div>
              {authMessage.text && (
                <p className={`text-xs ${authMessage.type === 'error' ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {authMessage.text}
                </p>
              )}
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-sm transition mt-2"
              >
                Finaliser mon inscription
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // TABLEAU DE BORD CONNECTE MULTI-MEMBRES
  // ============================================================================
  const totalValue = holdings.reduce((acc, h) => acc + Number(h.quantity) * Number(h.current_price), 0);
  const totalCost = holdings.reduce((acc, h) => acc + Number(h.quantity) * Number(h.avg_price), 0);
  const totalPerf = totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0;
  const visibility = profile?.portfolio_visibility || 'private';

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 border-b border-blue-900/50 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">CC</div>
          <div>
            <h1 className="font-bold text-white text-base">Consensus Club</h1>
            <span className="text-xs text-sky-400">
              Membre : <strong>{profile?.username || session.user.email}</strong> ({members.length} inscrits)
            </span>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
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
            <Shield className="w-4 h-4" /> Mon Portefeuille
          </button>
          <button
            onClick={() => setActiveTab('community')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === 'community' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" /> Membres &amp; Portefeuilles
          </button>
          <button
            onClick={() => { setActiveTab('secteurs'); setOpenSector(null); }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === 'secteurs' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4" /> Secteurs ({SECTEURS.length})
          </button>
        </nav>

        <button
          onClick={() => supabase.auth.signOut()}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition"
        >
          <LogOut className="w-4 h-4" /> Déconnexion
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        {/* ONGLET 1 : PORTEFEUILLE CONSENSUS */}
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
                  {holdings.filter(h => h.envelope === 'PEA').length} PEA / {holdings.filter(h => h.envelope === 'CTO').length} CTO
                </p>
              </div>
            </div>

            <div className="bg-slate-900 border border-blue-900/50 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex justify-between items-center">
                <h2 className="font-semibold text-white text-sm">Lignes actives du Portefeuille Modèle</h2>
                <span className="text-xs text-emerald-400">Synchronisé en temps réel pour tous les membres</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-blue-950/60 text-sky-300 uppercase">
                    <tr>
                      <th className="px-4 py-3">Valeur</th>
                      <th className="px-4 py-3">Ticker</th>
                      <th className="px-4 py-3">Enveloppe</th>
                      <th className="px-4 py-3 text-right">Qté</th>
                      <th className="px-4 py-3 text-right">PRU</th>
                      <th className="px-4 py-3 text-right">Cours</th>
                      <th className="px-4 py-3 text-right">Poids</th>
                      <th className="px-4 py-3 text-right">+/- Value</th>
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
                              h.envelope === 'PEA' ? 'bg-blue-900/60 text-blue-300' : 'bg-cyan-900/60 text-cyan-300'
                            }`}>
                              {h.envelope}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">{h.quantity}</td>
                          <td className="px-4 py-3 text-right">{Number(h.avg_price).toFixed(2)} €</td>
                          <td className="px-4 py-3 text-right font-semibold">{Number(h.current_price).toFixed(2)} €</td>
                          <td className="px-4 py-3 text-right text-slate-300">{weight.toFixed(1)} %</td>
                          <td className={`px-4 py-3 text-right font-semibold ${perf >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {perf >= 0 ? '+' : ''}{perf.toFixed(2)} %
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

        {/* ONGLET 2 : CHALLENGE & VOTES PARTAGES */}
        {activeTab === 'votes' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 h-fit">
              <h2 className="font-semibold text-white text-sm flex items-center gap-2 mb-4">
                <PlusCircle className="w-4 h-4 text-sky-400" /> Soumettre une action au club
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
                  Publier pour vote des membres
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              {proposals.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-400">
                  Aucune proposition pour le moment. Soyez le premier membre à soumettre une valeur !
                </div>
              ) : (
                proposals.map((p) => {
                  const propVotes = votes.filter((v) => v.proposal_id === p.id);
                  const score = propVotes.reduce((sum, v) => sum + v.vote_value, 0);
                  const myVote = propVotes.find((v) => v.user_id === session.user.id)?.vote_value;

                  return (
                    <div key={p.id} className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 space-y-3">
                      <div className="flex flex-wrap justify-between items-start gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-base">{p.name}</span>
                            <span className="font-mono text-xs bg-slate-800 px-2 py-0.5 rounded text-sky-400">{p.ticker}</span>
                            <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-0.5 rounded">{p.envelope}</span>
                            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded">{p.action_type}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Proposé par <strong className="text-sky-300">@{p.author_username}</strong> • Horizon : {p.horizon} ({propVotes.length} vote(s))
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
                        <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-lg p-3">
                          <span className="font-semibold text-emerald-400 block mb-1">Thèse Bull (Pour)</span>
                          <p className="text-slate-300">{p.thesis_bull}</p>
                        </div>
                        <div className="bg-rose-950/20 border border-rose-900/40 rounded-lg p-3">
                          <span className="font-semibold text-rose-400 block mb-1">Risques Bear (Contre)</span>
                          <p className="text-slate-300">{p.risks_bear}</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleVote(p.id, 1)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                              myVote === 1 ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" /> Pour (+1)
                          </button>
                          <button
                            onClick={() => handleVote(p.id, 0)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                              myVote === 0 ? 'bg-slate-700 border-slate-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300'
                            }`}
                          >
                            <MinusCircle className="w-3.5 h-3.5" /> Neutre (0)
                          </button>
                          <button
                            onClick={() => handleVote(p.id, -1)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                              myVote === -1 ? 'bg-rose-600 border-rose-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300'
                            }`}
                          >
                            <ThumbsDown className="w-3.5 h-3.5" /> Contre (-1)
                          </button>
                        </div>

                        {p.status === 'executed' ? (
                          <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-4 h-4" /> Intégré au Consensus
                          </span>
                        ) : (
                          <button
                            onClick={() => handleExecuteProposal(p)}
                            className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition"
                          >
                            Valider &amp; Intégrer
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ONGLET 3 : MON PORTEFEUILLE PERSONNEL */}
        {activeTab === 'personal' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-white text-sm">Consentement RGPD — Visibilité de votre portefeuille</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Choisissez si les autres membres du club peuvent consulter votre portefeuille dans l&apos;onglet &laquo; Membres &raquo;.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleVisibilityChange('private')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                    visibility === 'private' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" /> Privé (Moi uniquement)
                </button>
                <button
                  onClick={() => handleVisibilityChange('percent_only')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                    visibility === 'percent_only' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  <Percent className="w-3.5 h-3.5" /> Pourcentages uniquement
                </button>
                <button
                  onClick={() => handleVisibilityChange('public')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                    visibility === 'public' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Public complet
                </button>
              </div>
            </div>

            <form onSubmit={handleAddPersonal} className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 grid grid-cols-2 md:grid-cols-6 gap-3 text-xs">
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
              <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg py-2">
                + Ajouter ligne
              </button>
            </form>

            <div className="bg-slate-900 border border-blue-900/50 rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-800 flex justify-between items-center text-xs">
                <span className="font-semibold text-white">Vos lignes personnelles</span>
                <span className="text-sky-400">
                  Visibilité actuelle : {visibility === 'private' ? 'Privé' : visibility === 'percent_only' ? 'Pourcentages % uniquement' : 'Public complet'}
                </span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-blue-950/60 text-sky-300 uppercase">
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
                      <td className="px-4 py-3 text-right font-semibold">
                        {(Number(item.quantity) * Number(item.current_price)).toFixed(2)} €
                      </td>
                    </tr>
                  ))}
                  {personalHoldings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                        Aucune ligne personnelle enregistrée.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ONGLET 4 : ANNUAIRE DES MEMBRES & PORTEFEUILLES PARTAGES */}
        {activeTab === 'community' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {members.map((m) => {
              const memberLines = sharedHoldings.filter((h) => h.user_id === m.id);
              const memberTotal = memberLines.reduce((sum, l) => sum + Number(l.quantity) * Number(l.current_price), 0);

              return (
                <div key={m.id} className="bg-slate-900 border border-blue-900/50 rounded-xl p-5 space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="font-bold text-white text-sm">@{m.username}</h3>
                      <p className="text-[11px] text-slate-400">{m.first_name} {m.last_name}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                      m.portfolio_visibility === 'private'
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                    }`}>
                      {m.portfolio_visibility === 'private'
                        ? 'Portefeuille Privé'
                        : m.portfolio_visibility === 'percent_only'
                        ? 'Partagé (% uniquement)'
                        : 'Partagé (Complet)'}
                    </span>
                  </div>

                  {m.portfolio_visibility === 'private' ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      Ce membre a choisi de garder son portefeuille confidentiel.
                    </p>
                  ) : memberLines.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      Portefeuille partagé vide pour le moment.
                    </p>
                  ) : (
                    <div className="space-y-1.5 text-xs">
                      {memberLines.map((line) => {
                        const lineVal = Number(line.quantity) * Number(line.current_price);
                        const pct = memberTotal > 0 ? (lineVal / memberTotal) * 100 : 0;
                        return (
                          <div key={line.id} className="flex justify-between items-center py-1 border-b border-slate-800/50">
                            <span className="text-white font-medium">{line.name} <span className="text-sky-400 font-mono">({line.ticker})</span></span>
                            <div className="text-right">
                              <span className="font-semibold text-sky-300">{pct.toFixed(1)} %</span>
                              {m.portfolio_visibility === 'public' && (
                                <span className="text-slate-400 ml-2">({lineVal.toFixed(0)} €)</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ONGLET 5 : CARTOGRAPHIE DES 13 SECTEURS */}
        {activeTab === 'secteurs' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-5">
              <h2 className="font-semibold text-white text-sm flex items-center gap-2 mb-1">
                <Compass className="w-4 h-4 text-sky-400" /> Cartographie des 13 Secteurs Boursiers
              </h2>
              <p className="text-xs text-slate-400">
                Cliquez sur un secteur pour déployer ses valeurs, survolez une action pour voir son bandeau d&apos;information (cours &amp; PER indicatifs), puis proposez-la au vote du club en un clic.
              </p>
              <p className="text-[11px] text-amber-400/80 mt-2">
                Cours et PER : valeurs de référence indicatives, non temps réel, à actualiser dans &laquo; data/secteurs.js &raquo;. Document à but éducatif, ne constitue pas un conseil en investissement.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SECTEURS.map((secteur, sIdx) => {
                const isOpen = openSector === secteur.id;
                return (
                  <div key={secteur.id} className="bg-slate-900 border border-blue-900/50 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenSector(isOpen ? null : secteur.id)}
                      className="w-full text-left px-4 py-3 flex items-center justify-between gap-2 hover:bg-slate-800/60 transition"
                      style={{ background: isOpen ? 'rgba(30, 58, 138, 0.35)' : undefined }}
                    >
                      <div>
                        <span className="text-[11px] font-mono text-sky-400 mr-2">{String(sIdx + 1).padStart(2, '0')}</span>
                        <span className="font-semibold text-white text-xs">{secteur.nom}</span>
                        <p className="text-[11px] text-slate-400 mt-0.5">{secteur.sousTitre} &bull; {secteur.actions.length} valeur(s)</p>
                      </div>
                      <span className="text-sky-400 text-lg leading-none">{isOpen ? '-' : '+'}</span>
                    </button>

                    {isOpen && (
                      <div className="px-3 pb-3 pt-1 space-y-1.5">
                        {secteur.note && (
                          <p className="text-[11px] text-slate-400 italic px-1 py-2">{secteur.note}</p>
                        )}
                        {secteur.actions.map((stock) => (
                          <div key={secteur.id + stock.ticker + stock.nom} className="relative group">
                            <div className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 hover:border-sky-600 transition">
                              <div className="min-w-0">
                                <span className="text-xs font-medium text-white block truncate">
                                  {stock.nom} <span className="text-slate-400 font-normal">({stock.pays})</span>
                                </span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="font-mono text-[11px] text-sky-400">{stock.ticker}</span>
                                  <span className={`text-[10px] px-1.5 rounded font-semibold ${
                                    stock.enveloppe === 'PEA' ? 'bg-blue-900/60 text-blue-300' : 'bg-cyan-900/60 text-cyan-300'
                                  }`}>{stock.enveloppe}</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => proposeFromSector(stock)}
                                className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-blue-600 hover:bg-blue-500 text-white transition"
                                title="Soumettre au vote de la communauté"
                              >
                                <Vote className="w-3 h-3" /> Voter
                              </button>
                            </div>

                            {/* Bandeau d'information au survol */}
                            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 w-64 bg-slate-800 border border-sky-700 rounded-lg shadow-2xl px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                              <p className="text-[11px] font-semibold text-white">{stock.nom}</p>
                              <div className="flex justify-between text-[11px] mt-1">
                                <span className="text-slate-300">Cours indicatif</span>
                                <span className="font-semibold text-sky-300">
                                  {stock.cours_indicatif != null ? stock.cours_indicatif.toLocaleString('fr-FR') + ' €' : 'n/d'}
                                </span>
                              </div>
                              <div className="flex justify-between text-[11px]">
                                <span className="text-slate-300">PER indicatif</span>
                                <span className={`font-semibold ${
                                  stock.per_indicatif == null ? 'text-slate-400'
                                  : stock.per_indicatif < 15 ? 'text-emerald-400'
                                  : stock.per_indicatif > 40 ? 'text-amber-400' : 'text-sky-300'
                                }`}>
                                  {stock.per_indicatif != null ? stock.per_indicatif.toFixed(1) + 'x' : 'n/d (croissance/biotech)'}
                                </span>
                              </div>
                              {stock.catalyseur && (
                                <p className="text-[10px] text-slate-400 mt-1 border-t border-slate-700 pt-1">Catalyseur : {stock.catalyseur}</p>
                              )}
                            </div>
                          </div>
                        ))}
                        {secteur.actions.length === 0 && !secteur.note && (
                          <p className="text-[11px] text-slate-500 px-1 py-2">Aucune valeur pour le moment.</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800 py-4 px-6 text-center text-[11px] text-slate-500">
        Consensus Club — Plateforme communautaire à but éducatif. Aucun conseil en investissement financier (CIF).
      </footer>
    </div>
  );
}