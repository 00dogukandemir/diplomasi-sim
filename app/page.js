'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import { PRESET_SCENARIOS } from '../lib/scenarios';
import { Globe, Users, PlusCircle, Play, Sparkles, ShieldAlert } from 'lucide-react';

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('join'); // join, preset, custom
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [selectedPreset, setSelectedPreset] = useState('ethnic_crisis');
  const [totalRounds, setTotalRounds] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Özel Senaryo State'leri
  const [customTitle, setCustomTitle] = useState('Özel Diplomasi Simülasyonu');
  const [customActors, setCustomActors] = useState([
    {
      name: 'Ülke A',
      role_summary: 'Bölgesel aktör',
      secret_goal: 'En yüksek paraya ulaş.',
      para: 100,
      choice1: 'Sert Müdahale',
      choice1Para: 20,
      choice2: 'Diplomatik Uzlaşı',
      choice2Para: 5,
    },
    {
      name: 'Ülke B',
      role_summary: 'Komşu devlet',
      secret_goal: 'Ekonomini ve itibarını koru.',
      para: 100,
      choice1: 'Direniş Göster',
      choice1Para: -10,
      choice2: 'Taviz Ver',
      choice2Para: 15,
    },
  ]);
  const [customCardTitle, setCustomCardTitle] = useState('Beklenmedik Sınır Krizi');
  const [customCardDesc, setCustomCardDesc] = useState(
    'Uluslararası kamuoyu bölgeye odaklandı. Sert hamleler itibar kaybettiriyor.'
  );

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    setError('');
    const code = roomCodeInput.trim().toUpperCase();
    if (!code) return;

    setLoading(true);
    const { data, error: fetchErr } = await supabase
      .from('games')
      .select('room_code')
      .eq('room_code', code)
      .single();

    setLoading(false);
    if (fetchErr || !data) {
      setError('Bu koda ait aktif bir simülasyon odası bulunamadı.');
      return;
    }
    router.push(`/game/${code}`);
  };

  const createGameInDB = async (scenarioObj, roundsCount) => {
    setLoading(true);
    setError('');
    const roomCode = generateRoomCode();

    // 1. Oyunu oluştur
    const { data: gameData, error: gameErr } = await supabase
      .from('games')
      .insert({
        room_code: roomCode,
        title: scenarioObj.title,
        status: 'lobby',
        current_round: 1,
        total_rounds: Number(roundsCount),
        scenario_data: scenarioObj,
      })
      .select()
      .single();

    if (gameErr || !gameData) {
      setLoading(false);
      setError('Oda oluşturulurken bir veritabanı hatası oluştu: ' + gameErr?.message);
      return;
    }

    // 2. Aktörleri ekle
    const actorsPayload = scenarioObj.actors.map((a) => ({
      game_id: gameData.id,
      actor_key: a.actor_key,
      name: a.name,
      role_summary: a.role_summary,
      secret_goal: a.secret_goal,
      player_name: null,
      stats: a.initial_stats,
      initial_stats: a.initial_stats,
    }));

    await supabase.from('actors').insert(actorsPayload);

    // 3. Her tur için olay kartı ekle
    const cardsPayload = [];
    for (let r = 1; r <= Number(roundsCount); r++) {
      const cardTemplate =
        scenarioObj.eventCards[(r - 1) % scenarioObj.eventCards.length];
      cardsPayload.push({
        game_id: gameData.id,
        round_number: r,
        title: cardTemplate.title,
        description: cardTemplate.description,
        effect_summary: cardTemplate.effect_summary,
        modifiers: cardTemplate.modifiers || {},
        is_revealed: false,
      });
    }
    await supabase.from('event_cards').insert(cardsPayload);

    setLoading(false);
    router.push(`/game/${roomCode}?host=true`);
  };

  const handleStartPreset = () => {
    const scenario = PRESET_SCENARIOS[selectedPreset];
    createGameInDB(scenario, totalRounds);
  };

  const handleAddCustomActor = () => {
    setCustomActors([
      ...customActors,
      {
        name: `Ülke ${String.fromCharCode(65 + customActors.length)}`,
        role_summary: 'Yeni aktör tanımı',
        secret_goal: 'En yüksek kazancı sağla.',
        para: 100,
        choice1: 'Agresif Hamle',
        choice1Para: 25,
        choice2: 'İşbirliği Yap',
        choice2Para: 10,
      },
    ]);
  };

  const handleStartCustom = () => {
    const formattedScenario = {
      id: 'custom_' + Date.now(),
      title: customTitle,
      description: 'Oyun yöneticisi tarafından özel olarak kurgulanan simülasyon.',
      defaultRounds: totalRounds,
      actors: customActors.map((ca, idx) => ({
        actor_key: `custom_actor_${idx}`,
        name: ca.name,
        role_summary: ca.role_summary,
        secret_goal: ca.secret_goal,
        initial_stats: { para: Number(ca.para), itibar: 60, istikrar: 60 },
        choices: [
          {
            id: `c1_${idx}`,
            label: ca.choice1,
            desc: 'Birincil stratejik seçenek',
            baseEffect: {
              para: Number(ca.choice1Para),
              itibar: Number(ca.choice1Para) > 15 ? -15 : 5,
              istikrar: 5,
            },
          },
          {
            id: `c2_${idx}`,
            label: ca.choice2,
            desc: 'İkincil stratejik seçenek',
            baseEffect: {
              para: Number(ca.choice2Para),
              itibar: 10,
              istikrar: 5,
            },
          },
        ],
      })),
      eventCards: [
        {
          title: customCardTitle,
          description: customCardDesc,
          effect_summary: 'Tüm aktörlerin stratejik kararları kriz atmosferinden etkilenir.',
          modifiers: {},
        },
      ],
    };

    createGameInDB(formattedScenario, totalRounds);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      {/* Üst Başlık */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium mb-4">
          <Globe className="w-4 h-4" />
          Çok Oyunculu Siyaset ve Diplomasi Simülatörü
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white mb-3">
          KRİZ MASASI
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
          Aktörünü seç, kriz kartlarını analiz et, rakiplerinle müzakere yürüt ve en karlı stratejiyle masadan galip kalk.
        </p>
      </div>

      {/* Sekme Butonları */}
      <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-900 rounded-xl border border-slate-800 mb-8">
        <button
          onClick={() => setActiveTab('join')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition ${
            activeTab === 'join'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          Odaya Katıl
        </button>
        <button
          onClick={() => setActiveTab('preset')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition ${
            activeTab === 'preset'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Hazır Senaryo
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition ${
            activeTab === 'custom'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          Özel Kurgu
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {/* SEKME 1: ODAYA KATIL */}
      {activeTab === 'join' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-md mx-auto">
          <h2 className="text-xl font-bold text-white mb-2">Simülasyona Bağlan</h2>
          <p className="text-slate-400 text-sm mb-6">
            Oyun yöneticisinin paylaştığı 5 haneli oda kodunu girerek aktörünü seç.
          </p>
          <form onSubmit={handleJoinRoom} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase mb-1.5">
                Oda Kodu
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="Örn: K7X9P"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                className="w-full px-4 py-3.5 bg-slate-950 border border-slate-700 rounded-xl text-center text-2xl font-mono tracking-widest text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !roomCodeInput}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              {loading ? 'Kontrol Ediliyor...' : 'Masaya Otur'}
            </button>
          </form>
        </div>
      )}

      {/* SEKME 2: HAZIR SENARYO İLE ODA KUR */}
      {activeTab === 'preset' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">Hazır Senaryo Seçin</h2>
            <p className="text-slate-400 text-sm">
              Sınıf veya grup içi uygulama için dengelenmiş senaryolardan birini başlatın.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {Object.values(PRESET_SCENARIOS).map((scen) => (
              <div
                key={scen.id}
                onClick={() => {
                  setSelectedPreset(scen.id);
                  setTotalRounds(scen.defaultRounds);
                }}
                className={`cursor-pointer p-5 rounded-xl border transition ${
                  selectedPreset === scen.id
                    ? 'bg-indigo-600/15 border-indigo-500'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-800 text-indigo-300">
                    {scen.actors.length} Aktör
                  </span>
                  <span className="text-xs text-slate-400">
                    {scen.eventCards.length} Kriz Kartı
                  </span>
                </div>
                <h3 className="font-bold text-white text-base mb-1.5">{scen.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-3">
                  {scen.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {scen.actors.map((a) => (
                    <span
                      key={a.actor_key}
                      className="text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300"
                    >
                      {a.name.split(' ')[0]}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <label className="text-sm text-slate-300 font-medium">Tur Sayısı:</label>
              <select
                value={totalRounds}
                onChange={(e) => setTotalRounds(Number(e.target.value))}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value={2}>2 Tur (Hızlı Ders İçi)</option>
                <option value={3}>3 Tur (Standart)</option>
                <option value={4}>4 Tur (Derin Diplomasi)</option>
              </select>
            </div>

            <button
              onClick={handleStartPreset}
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              {loading ? 'Oda Kuruluyor...' : 'Yönetici Olarak Odayı Aç'}
            </button>
          </div>
        </div>
      )}

      {/* SEKME 3: ÖZEL SENARYO OLUŞTUR */}
      {activeTab === 'custom' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Senaryo Başlığı</label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Tur Sayısı</label>
              <input
                type="number"
                min={1}
                max={6}
                value={totalRounds}
                onChange={(e) => setTotalRounds(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
          </div>

          {/* Aktörler */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Aktörler ve Karar Seçenekleri</h3>
              <button
                type="button"
                onClick={handleAddCustomActor}
                className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30"
              >
                + Aktör Ekle
              </button>
            </div>

            {customActors.map((actor, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
              >
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Aktör Adı"
                    value={actor.name}
                    onChange={(e) => {
                      const copy = [...customActors];
                      copy[idx].name = e.target.value;
                      setCustomActors(copy);
                    }}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white"
                  />
                  <input
                    type="number"
                    placeholder="Başlangıç Parası"
                    value={actor.para}
                    onChange={(e) => {
                      const copy = [...customActors];
                      copy[idx].para = e.target.value;
                      setCustomActors(copy);
                    }}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Gizli Hedef"
                    value={actor.secret_goal}
                    onChange={(e) => {
                      const copy = [...customActors];
                      copy[idx].secret_goal = e.target.value;
                      setCustomActors(copy);
                    }}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Aktör Rol Özeti"
                  value={actor.role_summary}
                  onChange={(e) => {
                    const copy = [...customActors];
                    copy[idx].role_summary = e.target.value;
                    setCustomActors(copy);
                  }}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300"
                />
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Karar 1"
                      value={actor.choice1}
                      onChange={(e) => {
                        const copy = [...customActors];
                        copy[idx].choice1 = e.target.value;
                        setCustomActors(copy);
                      }}
                      className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                    />
                    <input
                      type="number"
                      placeholder="Para +/-"
                      value={actor.choice1Para}
                      onChange={(e) => {
                        const copy = [...customActors];
                        copy[idx].choice1Para = e.target.value;
                        setCustomActors(copy);
                      }}
                      className="w-20 px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Karar 2"
                      value={actor.choice2}
                      onChange={(e) => {
                        const copy = [...customActors];
                        copy[idx].choice2 = e.target.value;
                        setCustomActors(copy);
                      }}
                      className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                    />
                    <input
                      type="number"
                      placeholder="Para +/-"
                      value={actor.choice2Para}
                      onChange={(e) => {
                        const copy = [...customActors];
                        copy[idx].choice2Para = e.target.value;
                        setCustomActors(copy);
                      }}
                      className="w-20 px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Kriz Kartı */}
          <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
            <h3 className="text-xs font-bold uppercase text-amber-400">Olay / Kriz Kartı</h3>
            <input
              type="text"
              placeholder="Kart Başlığı"
              value={customCardTitle}
              onChange={(e) => setCustomCardTitle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="Kart Açıklaması"
              value={customCardDesc}
              onChange={(e) => setCustomCardDesc(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-300"
            />
          </div>

          <button
            onClick={handleStartCustom}
            disabled={loading}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition"
          >
            {loading ? 'Kuruluyor...' : 'Özel Simülasyonu Başlat'}
          </button>
        </div>
      )}
    </main>
  );
}
