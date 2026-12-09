export const PRESET_SCENARIOS = {
  ethnic_crisis: {
    id: 'ethnic_crisis',
    title: 'Asimetrik Etnik Kriz (Sınır ve Kimlik)',
    description:
      'Zayıf ve hak ihlallerine uğrayan bir devlet, onu sömüren güçlü bir komşu ve azınlıklarla etnik bağı bulunan bölgesel bir hami güç arasındaki hayatta kalma ve çıkar mücadelesi.',
    defaultRounds: 2,
    actors: [
      {
        actor_key: 'weak_state',
        name: 'Korya (Zayıf Devlet)',
        role_summary:
          'Ekonomik olarak kırılgan ve topraklarındaki azınlıklar ağır hak ihlallerine maruz kalan küçük devlet. Hayatta kalmak için dış desteğe muhtaç.',
        secret_goal:
          'Oyun sonunda ekonomini en az 60 birimde tut ve itibarını 70 üzerine çıkararak uluslararası koruma sağla.',
        initial_stats: { para: 50, itibar: 60, istikrar: 40 },
        choices: [
          {
            id: 'international_appeal',
            label: 'Uluslararası Mahkemeye Başvur',
            desc: 'Hak ihlallerini dünyaya duyur. İtibar kazandırır ama baskıcı komşuyu kızdırır.',
            baseEffect: { para: -5, itibar: 20, istikrar: 5 },
          },
          {
            id: 'secret_concession',
            label: 'Baskıcı Güce Gizli Taviz Ver',
            desc: 'Kaynak paylaşımı karşılığında baskıyı hafifletmesini iste. Para kazandırır, itibar kaybettirir.',
            baseEffect: { para: 25, itibar: -20, istikrar: -10 },
          },
          {
            id: 'patron_alliance',
            label: 'Etnik Hami Devletten Koruma İste',
            desc: 'Soydaşlık bağını kullanarak askeri ve mali yardım talep et.',
            baseEffect: { para: 10, itibar: 5, istikrar: 15 },
          },
        ],
      },
      {
        actor_key: 'oppressor',
        name: 'Velora (Baskıcı Güç)',
        role_summary:
          'Bölgenin en zengin ve askeri açıdan en güçlü ülkesi. Korya üzerindeki baskıyı sürdürerek ekonomik kaynakları sömürmeyi hedefliyor.',
        secret_goal:
          'Oyun sonunda en yüksek Paraya ulaş (en az 160 birim) ve büyük bir savaşa girmeden kazancını maksimize et.',
        initial_stats: { para: 120, itibar: 40, istikrar: 80 },
        choices: [
          {
            id: 'intensify_pressure',
            label: 'Baskıyı ve El Koymayı Artır',
            desc: 'Korya kaynaklarına el koy. Yüksek gelir getirir ama uluslararası tepki çeker.',
            baseEffect: { para: 40, itibar: -25, istikrar: 5 },
          },
          {
            id: 'economic_blockade',
            label: 'Ekonomik Abluka Uygula',
            desc: 'Doğrudan müdahale yerine ticareti keserek Korya’yı masaya zorla.',
            baseEffect: { para: 15, itibar: -10, istikrar: 0 },
          },
          {
            id: 'soft_diplomacy',
            label: 'Yumuşama ve Reform Sözü Ver',
            desc: 'Uluslararası baskıyı azaltmak için geçici tavizler ver.',
            baseEffect: { para: -10, itibar: 20, istikrar: -5 },
          },
        ],
      },
      {
        actor_key: 'patron',
        name: 'Aldon (Etnik Hami Devlet)',
        role_summary:
          'Korya’daki baskı gören halkla aynı etnik kökene sahip güçlü devlet. İç kamuoyu müdahale isterken hazine savaş maliyetinden kaçınıyor.',
        secret_goal:
          'Ekonomini 90 birimin altına düşürmeden oyun sonunda İç İstikrarını 85 üzerine çıkar.',
        initial_stats: { para: 110, itibar: 70, istikrar: 60 },
        choices: [
          {
            id: 'military_intervention',
            label: 'Sınıra Ordu Yığ ve Ültimatom Ver',
            desc: 'Velora’yı caydır ve iç kamuoyunu coştur. Maliyeti çok yüksektir.',
            baseEffect: { para: -35, itibar: 15, istikrar: 25 },
          },
          {
            id: 'financial_aid',
            label: 'Korya’ya Gizli Mali ve Lojistik Destek',
            desc: 'Doğrudan çatışmaya girmeden Korya’yı ayakta tut.',
            baseEffect: { para: -15, itibar: 10, istikrar: 10 },
          },
          {
            id: 'stay_neutral',
            label: 'Ekonomik Çıkarları Koru (Tarafsız Kal)',
            desc: 'Velora ile ticareti bozma. Para kazandırır ama halkın öfkesini çeker.',
            baseEffect: { para: 25, itibar: -20, istikrar: -25 },
          },
        ],
      },
    ],
    eventCards: [
      {
        title: 'Sızdırılan İhlal Görüntüleri',
        description:
          'Uluslararası medya, Korya sınırındaki hak ihlallerine dair uydu görüntülerini ve tanık ifadelerini manşete taşıdı!',
        effect_summary:
          'Bu tur baskı veya abluka seçenlerin İtibar kaybı 2 katına çıkar; Uluslararası Mahkeme veya Yardım seçenler +15 ekstra İtibar kazanır.',
        modifiers: {
          doubleRepLossChoices: ['intensify_pressure', 'economic_blockade'],
          bonusRepChoices: ['international_appeal', 'financial_aid'],
          bonusRepAmount: 15,
        },
      },
      {
        title: 'Küresel Enerji ve Ticaret Krizi',
        description:
          'Bölgedeki tedarik hatları daraldı. Nakit rezervi ve ticaret anlaşmaları her zamankinden daha kritik hale geldi.',
        effect_summary:
          'Bu tur askeri hamlelerin maliyeti (Para kaybı) 15 birim artar; ekonomik taviz ve tarafsızlık +15 ekstra Para getirir.',
        modifiers: {
          extraCostChoices: ['military_intervention', 'intensify_pressure'],
          extraCostAmount: 15,
          bonusMoneyChoices: ['secret_concession', 'stay_neutral'],
          bonusMoneyAmount: 15,
        },
      },
      {
        title: 'Sınırda Mülteci Akını',
        description:
          'Baskıdan kaçan on binlerce sivil Aldon sınırına dayandı. Bölgede tansiyon zirvede.',
        effect_summary:
          'Aldon tarafsız kalırsa ekstra -15 İstikrar kaybeder. Korya koruma isterse +10 ekstra Para kazanır.',
        modifiers: {
          penaltyStabilityChoice: 'stay_neutral',
          penaltyStabilityAmount: -15,
          bonusAidChoice: 'patron_alliance',
          bonusAidMoney: 10,
        },
      },
    ],
  },

  water_wars: {
    id: 'water_wars',
    title: 'Sınıraşan Sular ve Baraj Krizi',
    description:
      'Büyük bir nehrin kaynağını kontrol eden yukarı kıyıdaş ülke dev bir baraj inşa edince, aşağı kıyıdaş iki ülke kuraklık ve enerji kriziyle karşı karşıya kalır.',
    defaultRounds: 2,
    actors: [
      {
        actor_key: 'upstream',
        name: 'Nordya (Kaynak Ülke)',
        role_summary:
          'Nehrin doğduğu dağlara hakim güçlü ülke. Baraj projesiyle enerji ihracatçısı olmayı hedefliyor.',
        secret_goal: 'Oyun sonunda en az 150 Paraya ulaş.',
        initial_stats: { para: 100, itibar: 55, istikrar: 75 },
        choices: [
          {
            id: 'cut_water',
            label: 'Baraj Kapaklarını Kapat (Su Tut)',
            desc: 'Maksimum enerji üretimi ve gelir sağlar ama komşuları kuraklığa iter.',
            baseEffect: { para: 45, itibar: -30, istikrar: 10 },
          },
          {
            id: 'sell_water',
            label: 'Suyu Kota ve Ücretle Sat',
            desc: 'Su akışını ticari anlaşmaya bağla.',
            baseEffect: { para: 25, itibar: -10, istikrar: 5 },
          },
          {
            id: 'share_treaty',
            label: 'Adil Su Paylaşım Anlaşması İmzala',
            desc: 'Gelirden feragat et ama bölgesel barışı ve prestiji kazan.',
            baseEffect: { para: -10, itibar: 25, istikrar: 0 },
          },
        ],
      },
      {
        actor_key: 'midstream',
        name: 'Meridya (Orta Kıyıdaş)',
        role_summary:
          'Tarım ekonomisine dayalı orta ölçekli ülke. Hem Nordya ile ticaret yapıyor hem de susuzluk riski taşıyor.',
        secret_goal: 'İstikrarını 75 üzerinde tut ve en az 90 Paraya ulaş.',
        initial_stats: { para: 85, itibar: 65, istikrar: 60 },
        choices: [
          {
            id: 'joint_sanction',
            label: 'Aşağı Kıyıdaşla Ortak Ambargo Kur',
            desc: 'Nordya’ya karşı diplomatik ve ticari cephe aç.',
            baseEffect: { para: -15, itibar: 15, istikrar: 10 },
          },
          {
            id: 'bilateral_deal',
            label: 'Nordya ile Gizli Su Anlaşması Yap',
            desc: 'Diğer komşuyu yalnız bırakarak kendi suyunu garantiye al.',
            baseEffect: { para: -10, itibar: -20, istikrar: 15 },
          },
          {
            id: 'un_mediation',
            label: 'BM Arabuluculuğu Talep Et',
            desc: 'Uluslararası hukuk üzerinden baskı kur.',
            baseEffect: { para: 0, itibar: 20, istikrar: -5 },
          },
        ],
      },
      {
        actor_key: 'downstream',
        name: 'Deltan (Aşağı Kıyıdaş)',
        role_summary:
          'Nehrin denize döküldüğü yerdeki kalabalık ülke. Su kesilirse gıda krizi ve iç karışıklık yaşayacak.',
        secret_goal: 'İstikrarını 60 altına düşürme ve itibarını en az 75 yap.',
        initial_stats: { para: 70, itibar: 60, istikrar: 50 },
        choices: [
          {
            id: 'sabotage_threat',
            label: 'Baraja Askeri Operasyon Tehdidi',
            desc: 'Sert güç gösterisiyle masayı sars.',
            baseEffect: { para: -25, itibar: -15, istikrar: 20 },
          },
          {
            id: 'build_desalination',
            label: 'Acil Arıtma Tesislerine Yatırım Yap',
            desc: 'Yüksek maliyetle dışa bağımlılığı azalt.',
            baseEffect: { para: -30, itibar: 10, istikrar: 15 },
          },
          {
            id: 'coalition_diplomacy',
            label: 'Bölgesel İttifak ve Kamuoyu Baskısı',
            desc: 'Meridya ile birleşip uluslararası destek ara.',
            baseEffect: { para: -5, itibar: 25, istikrar: 5 },
          },
        ],
      },
    ],
    eventCards: [
      {
        title: 'Tarihi Kuraklık Dalgası',
        description:
          'Bölgede son 50 yılın en sıcak yazı yaşanıyor. Su rezervleri kritik eşiğin altına düştü!',
        effect_summary:
          'Su tutan ülkenin İtibarı -15 daha düşer; anlaşma veya arıtma seçenler +15 İstikrar kazanır.',
        modifiers: {
          doubleRepLossChoices: ['cut_water'],
          bonusRepChoices: ['share_treaty', 'build_desalination'],
          bonusRepAmount: 15,
        },
      },
      {
        title: 'Uluslararası Yeşil Finans Fonu',
        description:
          'Dünya Bankası, bölgesel su işbirliği yapan ülkelere dev hibe paketi açıkladı.',
        effect_summary:
          'Anlaşma ve arabuluculuk seçenlere +25 Para hibesi verilir.',
        modifiers: {
          bonusMoneyChoices: ['share_treaty', 'un_mediation', 'coalition_diplomacy'],
          bonusMoneyAmount: 25,
        },
      },
    ],
  },
};

// Tur Sonu Karar ve Olay Kartı Hesaplama Motoru
export function calculateRoundResults(actors, decisions, scenarioData, activeCard) {
  const decisionMap = {};
  decisions.forEach((d) => {
    decisionMap[d.actor_id] = d.choice_id;
  });

  // Aktör anahtarlarına göre seçimleri eşle (etkileşim matrisi için)
  const choiceByActorKey = {};
  actors.forEach((actor) => {
    choiceByActorKey[actor.actor_key] = decisionMap[actor.id];
  });

  const mods = activeCard?.modifiers || {};

  return actors.map((actor) => {
    const scenarioActor = scenarioData.actors.find(
      (a) => a.actor_key === actor.actor_key
    );
    const chosenId = decisionMap[actor.id];
    const choiceObj = scenarioActor?.choices.find((c) => c.id === chosenId);

    let deltaPara = choiceObj?.baseEffect?.para || 0;
    let deltaItibar = choiceObj?.baseEffect?.itibar || 0;
    let deltaIstikrar = choiceObj?.baseEffect?.istikrar || 0;
    const notes = [];

    if (choiceObj) {
      notes.push(`Karar (${choiceObj.label}): temel etki uygulandı.`);
    }

    // 1. Etkileşim (Oyun Teorisi Matrisi) Kuralları
    if (
      choiceByActorKey['oppressor'] === 'intensify_pressure' &&
      choiceByActorKey['patron'] === 'military_intervention'
    ) {
      if (actor.actor_key === 'oppressor') {
        deltaPara -= 30;
        deltaItibar -= 15;
        notes.push('Aldon askeri müdahale tehdidiyle sömürü gelirini kesti (-30 Para, -15 İtibar).');
      }
      if (actor.actor_key === 'weak_state') {
        deltaIstikrar += 15;
        notes.push('Hami devletin müdahalesi halkta umut yarattı (+15 İstikrar).');
      }
    }

    if (
      choiceByActorKey['weak_state'] === 'secret_concession' &&
      choiceByActorKey['oppressor'] === 'intensify_pressure'
    ) {
      if (actor.actor_key === 'oppressor') {
        deltaPara += 20;
        notes.push('Korya gizli taviz verince Velora ekstra kazanç sağladı (+20 Para).');
      }
    }

    if (
      choiceByActorKey['weak_state'] === 'patron_alliance' &&
      choiceByActorKey['patron'] === 'financial_aid'
    ) {
      if (actor.actor_key === 'weak_state') {
        deltaPara += 20;
        deltaIstikrar += 10;
        notes.push('Aldon’un mali yardımı Korya hazinesine ulaştı (+20 Para, +10 İstikrar).');
      }
    }

    // 2. Olay Kartı Çarpanları
    if (mods.doubleRepLossChoices?.includes(chosenId) && deltaItibar < 0) {
      deltaItibar *= 2;
      notes.push('Olay Kartı Etkisi: Uluslararası tepki nedeniyle İtibar kaybı ikiye katlandı!');
    }
    if (mods.bonusRepChoices?.includes(chosenId)) {
      deltaItibar += mods.bonusRepAmount || 0;
      notes.push(`Olay Kartı Etkisi: +${mods.bonusRepAmount} ekstra İtibar.`);
    }
    if (mods.extraCostChoices?.includes(chosenId)) {
      deltaPara -= mods.extraCostAmount || 0;
      notes.push(`Olay Kartı Etkisi: Kriz nedeniyle -${mods.extraCostAmount} ekstra maliyet.`);
    }
    if (mods.bonusMoneyChoices?.includes(chosenId)) {
      deltaPara += mods.bonusMoneyAmount || 0;
      notes.push(`Olay Kartı Etkisi: +${mods.bonusMoneyAmount} ekstra ekonomik kazanç.`);
    }
    if (mods.penaltyStabilityChoice === chosenId) {
      deltaIstikrar += mods.penaltyStabilityAmount || 0;
      notes.push(`Olay Kartı Etkisi: İç kamuoyu tepkisi (${mods.penaltyStabilityAmount} İstikrar).`);
    }
    if (mods.bonusAidChoice === chosenId) {
      deltaPara += mods.bonusAidMoney || 0;
      notes.push(`Olay Kartı Etkisi: Acil dış yardım (+${mods.bonusAidMoney} Para).`);
    }

    const newStats = {
      para: Math.max(0, (actor.stats.para || 0) + deltaPara),
      itibar: Math.max(0, Math.min(100, (actor.stats.itibar || 0) + deltaItibar)),
      istikrar: Math.max(0, Math.min(100, (actor.stats.istikrar || 0) + deltaIstikrar)),
    };

    return {
      ...actor,
      newStats,
      deltas: { para: deltaPara, itibar: deltaItibar, istikrar: deltaIstikrar },
      notes,
    };
  });
}
