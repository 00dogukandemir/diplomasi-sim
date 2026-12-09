'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { calculateRoundResults } from '../../../lib/scenarios';
import {
  Copy,
  Check,
  Sparkles,
  Lock,
  Unlock,
  Trophy,
  Eye,
  EyeOff,
  Users,
  ArrowRight,
  Layers,
  ShieldCheck,
  Coins,
  Award,
  Activity,
} from 'lucide-react';

export default function GameRoomPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const roomCode = (params?.code || '').toString().toUpperCase();
  const isHost = searchParams?.get('host') === 'true';

  const [game, setGame] = useState(null);
  const [actors, setActors] = useState([]);
  const [cards, setCards] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Oyuncu oturum state'leri
  const [playerNameInput, setPlayerNameInput] = useState('');
  const [selectedActorId, setSelectedActorId] = useState(null);
  const [chosenChoiceId, setChosenChoiceId] = useState('');
  const [showSecret, setShowSecret] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Tur özet notları
  const [roundSummaryNotes, setRoundSummaryNotes] = useState([]);

  const fetchAllData = useCallback(async () => {
    if (!roomCode) return;
    const { data: gameData } = await supabase
      .from('games')
      .select('*')
      .eq('room_code', roomCode)
      .single();

    if (!gameData) {
      setLoading(false);
      return;
    }

    setGame(gameData);

    const [{ data: actorsData }, { data: cardsData }, { data: decData }] =
      await Promise.all([
        supabase
          .from('actors')
          .select('*')
          .eq('game_id', gameData.id)
          .order('id', { ascending: true }),
        supabase
          .from('event_cards')
          .select('*')
          .eq('game_id', gameData.id)
          .order('round_number', { ascending: true }),
        supabase
          .from('decisions')
          .select('*')
          .eq('game_id', gameData.id)
          .eq('round_number', gameData.current_round),
      ]);

    setActors(actorsData || []);
    setCards(cardsData || []);
    setDecisions(decData || []);

    // Tarayıcıda kayıtlı oyuncu aktörünü geri yükle
    const savedActorId = localStorage.getItem(`sim_actor_${roomCode}`);
    if (savedActorId && actorsData?.some((a) => a.id === savedActorId)) {
      setSelectedActorId(savedActorId);
    }

    setLoading(false);
  }, [roomCode]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Realtime abonelik
  useEffect(() => {
    if (!game?.id) return;

    const channel = supabase
      .channel(`room-${game.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'games', filter: `id=eq.${game.id}` },
        () => fetchAllData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'actors', filter: `game_id=eq.${game.id}` },
        () => fetchAllData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'event_cards', filter: `game_id=eq.${game.id}` },
        () => fetchAllData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'decisions', filter: `game_id=eq.${game.id}` },
        () => fetchAllData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [game?.id, fetchAllData]);

  const handleCopyInvite = () => {
    const baseUrl = window.location.origin;
    const inviteUrl = `${baseUrl}/game/${roomCode}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Oyuncu aktör seçimi
  const handleClaimActor = async (actor) => {
    const cleanName = playerNameInput.trim();
    if (!cleanName) {
      alert('Lütfen önce ismini yaz.');
      return;
    }
    if (actor.player_name && actor.player_name !== cleanName) {
      alert('Bu aktör başka bir oyuncu tarafından seçilmiş.');
      return;
    }

    setSubmitting(true);
    await supabase
      .from('actors')
      .update({ player_name: cleanName })
      .eq('id', actor.id);

    localStorage.setItem(`sim_actor_${roomCode}`, actor.id);
    setSelectedActorId(actor.id);
    setSubmitting(false);
    fetchAllData();
  };

  // Yönetici: Oyunu başlat -> 1. Tur Olay Kartı Fazına geç
  const handleStartGame = async () => {
    await supabase
      .from('games')
      .update({ status: 'event_card', current_round: 1 })
      .eq('id', game.id);
    fetchAllData();
  };

  // Yönetici: Mevcut turun olay kartını çek ve aç
  const handleRevealCard = async () => {
    const currentCard = cards.find((c) => c.round_number === game.current_round);
    if (currentCard) {
      await supabase
        .from('event_cards')
        .update({ is_revealed: true })
        .eq('id', currentCard.id);
    }
    await supabase
      .from('games')
      .update({ status: 'negotiation' })
      .eq('id', game.id);
    fetchAllData();
  };

  // Oyuncu: Karar kilitleme
  const handleLockDecision = async (e) => {
    e.preventDefault();
    if (!selectedActorId || !chosenChoiceId) return;

    setSubmitting(true);
    await supabase.from('decisions').upsert(
      {
        game_id: game.id,
        round_number: game.current_round,
        actor_id: selectedActorId,
        choice_id: chosenChoiceId,
        is_locked: true,
      },
      { onConflict: 'game_id,round_number,actor_id' }
    );
    setSubmitting(false);
    fetchAllData();
  };

  // Yönetici: Turu hesapla ve sonuç ekranına geç
  const handleEvaluateRound = async () => {
    const activeCard = cards.find((c) => c.round_number === game.current_round);
    const evaluated = calculateRoundResults(
      actors,
      decisions,
      game.scenario_data,
      activeCard
    );

    const allNotes = [];
    for (const item of evaluated) {
      await supabase
        .from('actors')
        .update({ stats: item.newStats })
        .eq('id', item.id);

      item.notes.forEach((n) => {
        allNotes.push(`${item.name}: ${n}`);
      });
    }

    setRoundSummaryNotes(allNotes);
    await supabase
      .from('games')
      .update({ status: 'results' })
      .eq('id', game.id);

    fetchAllData();
  };

  // Yönetici: Sonraki tura geç veya oyunu bitir
  const handleNextRoundOrFinish = async () => {
    setChosenChoiceId('');
    if (game.current_round < game.total_rounds) {
      await supabase
        .from('games')
        .update({
          current_round: game.current_round + 1,
          status: 'event_card',
        })
        .eq('id', game.id);
    } else {
      await supabase
        .from('games')
        .update({ status: 'finished' })
        .eq('id', game.id);
    }
    fetchAllData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        Simülasyon odası yükleniyor...
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Oda Bulunamadı</h1>
        <p className="text-slate-400 text-sm mb-4">
          <strong>{roomCode}</strong> kodlu aktif bir oda mevcut değil.
        </p>
        <a
          href="/"
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium"
        >
          Ana Sayfaya Dön
        </a>
      </div>
    );
  }

  const currentActor = actors.find((a) => a.id === selectedActorId);
  const scenarioActorDef = game.scenario_data?.actors?.find(
    (sa) => sa.actor_key === currentActor?.actor_key
  );
  const currentCard = cards.find((c) => c.round_number === game.current_round);
  const myDecision = decisions.find((d) => d.actor_id === selectedActorId);

  const sortedByWealth = [...actors].sort(
    (a, b) => (b.stats?.para || 0) - (a.stats?.para || 0)
  );

  return (
    <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Üst Oda Barı */}
      <header className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="px-2.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-mono text-xs font-bold">
              ODA: {game.room_code}
            </span>
            <span className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 text-xs font-medium">
              Tur {game.current_round} / {game.total_rounds}
            </span>
            {isHost && (
              <span className="px-2.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold">
                Yönetici Modu
              </span>
            )}
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-white">{game.title}</h1>
        </div>

        <button
          onClick={handleCopyInvite}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-medium text-white transition"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              Davet Linki Kopyalandı
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-indigo-400" />
              Oyuncu Davet Linkini Kopyala
            </>
          )}
        </button>
      </header>

      {/* DURUM 1: LOBİ (AKTÖR SEÇİMİ) */}
      {game.status === 'lobby' && (
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                Aktör Seçimi ve Lobi
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                {game.scenario_data?.description}
              </p>
            </div>
          </div>

          {/* Oyuncu İsmi Girişi */}
          {!currentActor && (
            <div className="max-w-md">
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">
                Katılımcı Adın / Rumuzun
              </label>
              <input
                type="text"
                placeholder="Örn: Ahmet veya Delegasyon 1"
                value={playerNameInput}
                onChange={(e) => setPlayerNameInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {/* Aktör Kartları */}
          <div className="grid md:grid-cols-3 gap-4">
            {actors.map((actor) => {
              const isTaken = Boolean(actor.player_name);
              const isMine = actor.id === selectedActorId;
              return (
                <div
                  key={actor.id}
                  className={`p-5 rounded-xl border flex flex-col justify-between transition ${
                    isMine
                      ? 'bg-emerald-950/30 border-emerald-500'
                      : isTaken
                      ? 'bg-slate-950/50 border-slate-800 opacity-80'
                      : 'bg-slate-950 border-slate-800 hover:border-indigo-500/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-bold text-white text-base">{actor.name}</h3>
                      {isTaken ? (
                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-medium">
                          {actor.player_name}
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                          Boşta
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">
                      {actor.role_summary}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Başlangıç Para:</span>
                      <span className="font-mono font-bold text-amber-400">
                        {actor.stats?.para}
                      </span>
                    </div>

                    {!isMine && !isTaken && (
                      <button
                        onClick={() => handleClaimActor(actor)}
                        disabled={submitting}
                        className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                      >
                        Bu Aktörü Üstlen
                      </button>
                    )}

                    {isMine && (
                      <div className="text-center py-2 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                        ✓ Aktörün Seçildi
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {isHost && (
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={handleStartGame}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center gap-2 transition"
              >
                Simülasyonu Başlat (1. Tur Kriz Kartı)
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* DURUM 2: OLAY KARTI ÇEKİM FAZI */}
      {game.status === 'event_card' && (
        <section className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 sm:p-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <Layers className="w-4 h-4" />
            {game.current_round}. Tur Öncesi Olay Kartı Çekimi
          </div>

          <h2 className="text-2xl font-extrabold text-white">
            Tur Kararlarından Önce Kritik Gelişme!
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm">
            Her tur başında çekilen olay kartı, masadaki güç dengesini ve kararların ekonomik/diplomatik getirilerini değiştirir.
          </p>

          {isHost ? (
            <button
              onClick={handleRevealCard}
              className="px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4" />
              {game.current_round}. Tur Olay Kartını Aç ve Müzakeriyi Başlat
            </button>
          ) : (
            <div className="text-sm text-indigo-300 animate-pulse">
              Yöneticinin bu turun olay kartını açması bekleniyor...
            </div>
          )}
        </section>
      )}

      {/* DURUM 3: MÜZAKERE VE KARAR VERME FAZI */}
      {game.status === 'negotiation' && (
        <div className="space-y-6">
          {/* Açılan Olay Kartı Banner */}
          {currentCard && (
            <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 border border-amber-500/40 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1.5">
                <Sparkles className="w-4 h-4" />
                Aktif Olay Kartı — Tur {game.current_round}
              </div>
              <h2 className="text-xl font-extrabold text-white mb-2">
                {currentCard.title}
              </h2>
              <p className="text-slate-300 text-sm mb-3">{currentCard.description}</p>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 font-medium">
                <strong>Etki Kuralı:</strong> {currentCard.effect_summary}
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Sol 2 Kolon: Oyuncu Karar Paneli */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              {currentActor ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-xs text-indigo-400 font-semibold">
                        Aktif Aktörün
                      </span>
                      <h3 className="text-xl font-bold text-white">
                        {currentActor.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-mono">
                      <span className="px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 font-bold">
                        Para: {currentActor.stats?.para}
                      </span>
                      <span className="px-2.5 py-1 rounded bg-sky-500/15 text-sky-300 font-bold">
                        İtibar: {currentActor.stats?.itibar}
                      </span>
                      <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                        İstikrar: {currentActor.stats?.istikrar}
                      </span>
                    </div>
                  </div>

                  {/* Gizli Ajanda Kutusu */}
                  <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold uppercase text-indigo-300">
                        Gizli Hedefin (Sadece Sana Özel)
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowSecret(!showSecret)}
                        className="text-xs text-indigo-300 flex items-center gap-1"
                      >
                        {showSecret ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Gizle
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Göster
                          </>
                        )}
                      </button>
                    </div>
                    {showSecret && (
                      <p className="text-sm text-indigo-100">{currentActor.secret_goal}</p>
                    )}
                  </div>

                  {/* Karar Seçenekleri */}
                  {myDecision?.is_locked ? (
                    <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                      <Lock className="w-6 h-6 text-emerald-400 mx-auto" />
                      <h4 className="font-bold text-white">
                        {game.current_round}. Tur Kararın Kilitlendi!
                      </h4>
                      <p className="text-xs text-slate-300">
                        Diğer aktörlerin kararlarını kilitlemesi bekleniyor. Diplomasi masasında müzakereye devam edebilirsin.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleLockDecision} className="space-y-3">
                      <h4 className="text-sm font-bold text-white">
                        Bu Tur İçin Stratejik Kararını Seç:
                      </h4>
                      {(scenarioActorDef?.choices || []).map((choice) => (
                        <label
                          key={choice.id}
                          onClick={() => setChosenChoiceId(choice.id)}
                          className={`block p-4 rounded-xl border cursor-pointer transition ${
                            chosenChoiceId === choice.id
                              ? 'bg-indigo-600/20 border-indigo-500'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-sm text-white">
                              {choice.label}
                            </span>
                            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-900 text-amber-300">
                              Para {choice.baseEffect?.para >= 0 ? '+' : ''}
                              {choice.baseEffect?.para}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">{choice.desc}</p>
                        </label>
                      ))}

                      <button
                        type="submit"
                        disabled={!chosenChoiceId || submitting}
                        className="w-full mt-3 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                      >
                        <Lock className="w-4 h-4" />
                        {submitting ? 'Kilitleniyor...' : 'Kararı Onayla ve Kilitle'}
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <div className="text-center py-10 text-slate-400 text-sm">
                  Yönetici ekranındasın veya henüz bir aktör seçmedin. Sağ panelden aktör durumlarını takip edebilirsin.
                </div>
              )}
            </div>

            {/* Sağ Kolon: Canlı Karar Takibi ve Yönetici Butonu */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center justify-between">
                <span>Aktör Karar Durumu</span>
                <span className="text-xs font-mono text-indigo-300">
                  {decisions.length} / {actors.length} Kilitli
                </span>
              </h3>

              <div className="space-y-2.5">
                {actors.map((act) => {
                  const locked = decisions.some((d) => d.actor_id === act.id);
                  return (
                    <div
                      key={act.id}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{act.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {act.player_name || 'Oyuncu bekleniyor'}
                        </div>
                      </div>
                      {locked ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                          <Lock className="w-3.5 h-3.5" /> Hazır
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-900 px-2.5 py-1 rounded-lg">
                          <Unlock className="w-3.5 h-3.5" /> Düşünüyor
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {isHost && (
                <div className="pt-4 border-t border-slate-800">
                  <button
                    onClick={handleEvaluateRound}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition"
                  >
                    Turu Hesapla ve Sonuçları Aç
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DURUM 4: TUR SONUÇLARI */}
      {game.status === 'results' && (
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs font-bold uppercase text-emerald-400">
                {game.current_round}. Tur Sonuç Raporu
              </span>
              <h2 className="text-2xl font-extrabold text-white">
                Güncel Güç Dengesi ve Kazançlar
              </h2>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {sortedByWealth.map((act, idx) => (
              <div
                key={act.id}
                className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    #{idx + 1} Sıra
                  </span>
                  <span className="text-xs text-slate-400">
                    {act.player_name || 'Atanmamış'}
                  </span>
                </div>
                <h3 className="font-bold text-white text-base">{act.name}</h3>
                <div className="space-y-1.5 text-xs font-mono pt-2 border-t border-slate-900">
                  <div className="flex justify-between text-amber-300 font-bold">
                    <span className="flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" /> Para:
                    </span>
                    <span>{act.stats?.para}</span>
                  </div>
                  <div className="flex justify-between text-sky-300">
                    <span className="flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> İtibar:
                    </span>
                    <span>{act.stats?.itibar}</span>
                  </div>
                  <div className="flex justify-between text-emerald-300">
                    <span className="flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5" /> İstikrar:
                    </span>
                    <span>{act.stats?.istikrar}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {roundSummaryNotes.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
              <h4 className="text-xs font-bold uppercase text-indigo-300 mb-2">
                Tur Analiz ve Etki Kayıtları
              </h4>
              {roundSummaryNotes.map((note, i) => (
                <p key={i} className="text-xs text-slate-300">
                  • {note}
                </p>
              ))}
            </div>
          )}

          {isHost && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleNextRoundOrFinish}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm flex items-center gap-2 transition"
              >
                {game.current_round < game.total_rounds
                  ? `${game.current_round + 1}. Tura Geç (Yeni Olay Kartı)`
                  : 'Simülasyonu Tamamla ve Final Tablosunu Aç'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* DURUM 5: OYUN SONU / FİNAL LİDERLİK TABLOSU */}
      {game.status === 'finished' && (
        <section className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
            <h2 className="text-3xl font-extrabold text-white">
              Simülasyon Tamamlandı
            </h2>
            <p className="text-slate-400 text-sm">
              Tüm turlar sona erdi. İşte aktörlerin final ekonomik kazançları ve hedefleri:
            </p>
          </div>

          <div className="space-y-3">
            {sortedByWealth.map((act, index) => (
              <div
                key={act.id}
                className={`p-4 sm:p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  index === 0
                    ? 'bg-amber-500/10 border-amber-500/50'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-amber-400">
                      #{index + 1}
                    </span>
                    <h3 className="font-bold text-white text-base">{act.name}</h3>
                    {act.player_name && (
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {act.player_name}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    <strong>Gizli Hedef:</strong> {act.secret_goal}
                  </p>
                </div>

                <div className="flex items-center gap-4 font-mono text-sm">
                  <div className="text-right">
                    <div className="text-[10px] uppercase text-slate-400">Final Para</div>
                    <div className="text-lg font-extrabold text-amber-400">
                      {act.stats?.para}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase text-slate-400">İtibar</div>
                    <div className="font-bold text-sky-300">{act.stats?.itibar}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase text-slate-400">İstikrar</div>
                    <div className="font-bold text-emerald-300">
                      {act.stats?.istikrar}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-4">
            <a
              href="/"
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Yeni Simülasyon Odası Kur
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
