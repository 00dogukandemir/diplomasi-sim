export const PRESET_SCENARIOS = {
  ethnic_crisis: {
    id: 'ethnic_crisis',
    title: 'Asimetrik Etnik Kriz (Sınır ve Kimlik)',
    description:
      'Zayıf ve hak ihlallerine uğrayan Korya, onu sömüren güçlü Velora ve azınlıklarla etnik bağı bulunan bölgesel güç Aldon arasındaki çok turlu hayatta kalma ve çıkar mücadelesi.',
    defaultRounds: 2,
    actors: [
      {
        actor_key: 'weak_state',
        name: 'Korya (Zayıf Devlet)',
        role_summary:
          'Ekonomik olarak kırılgan ve topraklarındaki azınlıklar ağır hak ihlallerine maruz kalan küçük devlet. Hayatta kalmak için dış desteğe muhtaç.',
        secret_goal:
          'Oyun sonunda ekonomini en az 65 birimde tut ve itibarını 70 üzerine çıkararak uluslararası koruma sağla.',
        initial_stats: { para: 50, itibar: 60, istikrar: 40 },
        choices: [
          {
            id: 'international_appeal',
            label: 'Uluslararası Mahkemeye Başvur',
            desc: 'Hak ihlallerini dünyaya duyur. İtibar kazandırır ama baskıcı komşuyu kızdırır.',
            baseEffect: { para: -5, itibar: 20, istikrar: 5 },
            narrative: 'Korya delegasyonu Lahey’de Velora’nın hak ihlallerini belgeleyen dosyayı dünya basınına sundu.',
          },
          {
            id: 'secret_concession',
            label: 'Baskıcı Güce Gizli Taviz Ver',
            desc: 'Maden ve gümrük paylaşımı karşılığında baskıyı hafifletmesini iste. Para kazandırır, itibar kaybettirir.',
            baseEffect: { para: 25, itibar: -20, istikrar: -10 },
            narrative: 'Korya hükümeti kapalı kapılar ardında Velora’ya ticari imtiyazlar tanıyarak nefes almaya çalıştı.',
          },
          {
            id: 'patron_alliance',
            label: 'Etnik Hami Devletten Koruma İste',
            desc: 'Soydaşlık bağını kullanarak Aldon’dan acil askeri ve mali yardım talep et.',
            baseEffect: { para: 10, itibar: 5, istikrar: 15 },
            narrative: 'Korya yönetimi, etnik bağları vurgulayarak Aldon’u garantörlük sorumluluğunu yerine getirmeye çağırdı.',
          },
        ],
        // 2. Tur Dinamik Seçenekleri (1. tur kararlarına göre şekillenir)
        nextRoundChoices: {
          international_appeal: [
            {
              id: 'un_peacekeepers',
              label: 'BM Barış Gücü Konuşlandırılmasını İste',
              desc: '1. turdaki mahkeme başvurusunun yarattığı meşruiyetle sınıra uluslararası gözlemci çağır.',
              baseEffect: { para: -10, itibar: 25, istikrar: 20 },
              narrative: 'Uluslararası kamuoyunun desteğini arkasına alan Korya, sınır hattına BM gözlemcilerinin yerleşmesini sağladı.',
            },
            {
              id: 'sanction_bargain',
              label: 'Yaptırım Tehdidini Koz Olarak Kullan',
              desc: 'Velora’ya karşı açılan davayı geri çekme karşılığında yüksek tazminat talep et.',
              baseEffect: { para: 35, itibar: -15, istikrar: -5 },
              narrative: 'Korya, uluslararası davayı bir pazarlık kozuna çevirerek Velora’dan yüklü bir nakit akışı koparmaya çalıştı.',
            },
          ],
          secret_concession: [
            {
              id: 'deepen_vassalage',
              label: 'Ekonomik Ortaklığı Resmileştir',
              desc: 'İç kamuoyunun tepkisine rağmen Velora sermayesini ülkeye tamamen aç.',
              baseEffect: { para: 30, itibar: -15, istikrar: -20 },
              narrative: 'Korya, Velora ile tam ekonomik entegrasyona giderek hazinesini doldurdu ancak halk nezdinde bağımsızlığını tartıştırdı.',
            },
            {
              id: 'leak_secret_deal',
              label: 'Anlaşmayı Bozar ve Aldon’a Sığın',
              desc: 'Velora’nın baskılarını ifşa edip Aldon’dan son dakika kurtarma paketi iste.',
              baseEffect: { para: -10, itibar: 15, istikrar: 10 },
              narrative: 'Korya ani bir manevrayla Velora ile yaptığı gizli protokolü iptal edip yeniden soydaş hamisi Aldon’a döndü.',
            },
          ],
          patron_alliance: [
            {
              id: 'joint_defense_pact',
              label: 'Aldon ile Ortak Savunma Paktı İmzala',
              desc: 'Topraklarında Aldon üslerine izin vererek tam güvenlik şemsiyesi kur.',
              baseEffect: { para: 15, itibar: 10, istikrar: 25 },
              narrative: 'Korya ve Aldon arasında imzalanan ortak savunma paktı bölgedeki güç dengesini kökten değiştirdi.',
            },
            {
              id: 'autonomy_referendum',
              label: 'Azınlık Bölgeleri İçin Özerklik İlan Et',
              desc: 'Aldon’un desteğine güvenerek tartışmalı bölgelerde statü değişikliğine git.',
              baseEffect: { para: -15, itibar: -10, istikrar: 20 },
              narrative: 'Korya’nın tek taraflı statü adımı halkta coşku yaratırken komşu Velora’da alarm zillerini çaldırdı.',
            },
          ],
        },
      },
      {
        actor_key: 'oppressor',
        name: 'Velora (Baskıcı Güç)',
        role_summary:
          'Bölgenin en zengin ve askeri açıdan en güçlü ülkesi. Korya üzerindeki baskıyı sürdürerek ekonomik kaynakları sömürmeyi hedefliyor.',
        secret_goal:
          'Oyun sonunda en yüksek Paraya ulaş (en az 165 birim) ve büyük bir savaşa girmeden kazancını maksimize et.',
        initial_stats: { para: 120, itibar: 40, istikrar: 80 },
        choices: [
          {
            id: 'intensify_pressure',
            label: 'Baskıyı ve Kaynak El Koymayı Artır',
            desc: 'Korya sınırındaki madenlere el koy. Çok yüksek gelir getirir ama dünyayı ayağa kaldırır.',
            baseEffect: { para: 40, itibar: -25, istikrar: 5 },
            narrative: 'Velora birlikleri sınır hattındaki zengin maden havzalarında fiili kontrol ilan ederek gelirleri hazinesine aktardı.',
          },
          {
            id: 'economic_blockade',
            label: 'Ekonomik Abluka ve Gümrük Vergisi',
            desc: 'Doğrudan askeri hamle yerine ticareti keserek Korya’yı ekonomik olarak boğ.',
            baseEffect: { para: 20, itibar: -10, istikrar: 0 },
            narrative: 'Velora tüm sınır kapılarını kapatarak Korya ekonomisini dış dünyadan izole eden ağır bir abluka başlattı.',
          },
          {
            id: 'soft_diplomacy',
            label: 'Yumuşama ve Kalkınma Paketi Sun',
            desc: 'Uluslararası yaptırımlardan kaçınmak için geçici reform sözü ver.',
            baseEffect: { para: -10, itibar: 20, istikrar: -5 },
            narrative: 'Velora yönetimi şaşırtıcı bir hamleyle tansiyonu düşüren bir reform takvimi açıkladı.',
          },
        ],
        nextRoundChoices: {
          intensify_pressure: [
            {
              id: 'annex_border_zone',
              label: 'Tampon Bölgeyi İlhak Et',
              desc: '1. turda ele geçirdiğin kaynakları kalıcı hale getir. Muazzam gelir ama ağır izolasyon.',
              baseEffect: { para: 45, itibar: -30, istikrar: 10 },
              narrative: 'Velora, ele geçirdiği sınır şeridini kendi topraklarına kattığını duyurarak uluslararası hukuka meydan okudu.',
            },
            {
              id: 'ceasefire_with_loot',
              label: 'Kazancı Koru ve Ateşkes İlan Et',
              desc: 'İlk turda topladığın serveti riske atmadan geri çekilme takvimi açıkla.',
              baseEffect: { para: 10, itibar: 15, istikrar: -5 },
              narrative: 'Velora, elde ettiği ekonomik kazanımları cebine koyarak diplomatik baskıyı hafifletmek adına ateşkes ilan etti.',
            },
          ],
          economic_blockade: [
            {
              id: 'black_market_monopoly',
              label: 'Abluka Üzerinden Tekel Ticareti Kur',
              desc: 'Korya’ya temel ihtiyaçları fahiş fiyatlarla sadece kendi şirketlerin üzerinden sat.',
              baseEffect: { para: 35, itibar: -15, istikrar: 5 },
              narrative: 'Velora’nın uyguladığı abluka, Velora şirketlerinin bölgede tek satıcı konumuna gelmesiyle dev bir ranta dönüştü.',
            },
            {
              id: 'lift_blockade_for_shares',
              label: 'Hisse Devri Karşılığı Ablukayı Kaldır',
              desc: 'Korya limanlarının işletmesini 50 yıllığına devralıp kapıları aç.',
              baseEffect: { para: 25, itibar: 10, istikrar: 0 },
              narrative: 'Velora, liman işletme imtiyazları karşılığında sınır kapılarını yeniden açarak meşru bir kazanç elde etti.',
            },
          ],
          soft_diplomacy: [
            {
              id: 'regional_trade_union',
              label: 'Bölgesel Gümrük Birliği Kur',
              desc: '1. turda kazandığın itibarı kullanarak bölge ticaretinin lideri ol.',
              baseEffect: { para: 35, itibar: 15, istikrar: 10 },
              narrative: 'Velora’nın barışçıl imajı meyvesini verdi; kurulan gümrük birliği en çok Velora’nın dev sanayisine yaradı.',
            },
            {
              id: 'surprise_crackdown',
              label: 'Güven Ortamını Kullanıp Ani Baskın Yap',
              desc: 'Rakipler gevşemişken stratejik tesisleri ele geçir.',
              baseEffect: { para: 40, itibar: -35, istikrar: -10 },
              narrative: 'Velora’nın reform sözlerinin bir oyalama taktiği olduğu ortaya çıktı; ani operasyon tüm masayı sarstı.',
            },
          ],
        },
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
            desc: 'Velora’yı askeri güçle tehdit et. İç kamuoyunu coşturur ama hazineyi sarsar.',
            baseEffect: { para: -35, itibar: 15, istikrar: 25 },
            narrative: 'Aldon zırhlı tugayları Korya sınırına konuşlandı; başkentte milyonlar hükümetin kararlılığını kutladı.',
          },
          {
            id: 'financial_aid',
            label: 'Korya’ya Gizli Mali ve Lojistik Destek',
            desc: 'Doğrudan savaşa girmeden Korya’yı ayakta tutacak fon ve ekipman gönder.',
            baseEffect: { para: -15, itibar: 10, istikrar: 10 },
            narrative: 'Aldon, doğrudan çatışma riskini almadan Korya’ya can suyu olacak stratejik yardım paketini devreye soktu.',
          },
          {
            id: 'stay_neutral',
            label: 'Ekonomik Çıkarları Koru (Tarafsız Kal)',
            desc: 'Velora ile milyarlık ticareti bozma. Para kazandırır ama halkın öfkesini çeker.',
            baseEffect: { para: 25, itibar: -20, istikrar: -25 },
            narrative: 'Aldon yönetimi "ekonomik rasyonalite" vurgusuyla krize müdahil olmadı; sokaklarda protestolar başladı.',
          },
        ],
        nextRoundChoices: {
          military_intervention: [
            {
              id: 'peace_broker_summit',
              label: 'Askeri Güç Gölgesinde Barış Zirvesi Topla',
              desc: 'Orduyu geri çekme karşılığında Velora’dan tazminat ve güvenlik garantisi kopar.',
              baseEffect: { para: 20, itibar: 20, istikrar: 10 },
              narrative: 'Aldon, sınırda kurduğu askeri üstünlüğü diplomatik zafere çevirerek zirvenin mutlak hakimi oldu.',
            },
            {
              id: 'limited_airstrike',
              label: 'Sınırlı Cezalandırma Operasyonu Düzenle',
              desc: 'Velora’nın el koyduğu maden tesislerini vur. Büyük prestij ama ağır maliyet.',
              baseEffect: { para: -30, itibar: -10, istikrar: 20 },
              narrative: 'Aldon hava unsurları tartışmalı bölgedeki tesisleri hedef aldı; bölgede savaş tamtamları çalmaya başladı.',
            },
          ],
          financial_aid: [
            {
              id: 'reconstruction_contracts',
              label: 'Korya Altyapı İhalelerini Üstlen',
              desc: 'Verdiğin yardımların karşılığında Korya’nın yeniden inşasını kendi şirketlerine al.',
              baseEffect: { para: 25, itibar: 5, istikrar: 10 },
              narrative: 'Aldon şirketleri Korya’nın enerji ve ulaşım projelerini üstlenerek ilk turdaki yardım maliyetini telafi etti.',
            },
            {
              id: 'diplomatic_shield',
              label: 'Uluslararası Koalisyon Kur ve Yaptırım Uygula',
              desc: 'Küresel güçleri yanına çekerek Velora’yı diplomatik olarak kuşat.',
              baseEffect: { para: -10, itibar: 25, istikrar: 15 },
              narrative: 'Aldon’un öncülüğünde kurulan uluslararası koalisyon, Velora’ya karşı kapsamlı yaptırımları yürürlüğe koydu.',
            },
          ],
          stay_neutral: [
            {
              id: 'late_humanitarian_corridor',
              label: 'İç Baskıya Dayanamayıp İnsani Koridor Aç',
              desc: 'Protestoları dindirmek için son turda insani yardım operasyonu başlat.',
              baseEffect: { para: -15, itibar: 15, istikrar: 20 },
              narrative: 'Artan iç siyasi baskı karşısında geri adım atan Aldon, mülteciler ve soydaşlar için güvenli koridor açtı.',
            },
            {
              id: 'energy_deal_with_velora',
              label: 'Velora ile Ucuz Enerji Anlaşması İmzala',
              desc: 'Kriz ortamından faydalanıp Velora’dan indirimli doğalgaz ve maden al.',
              baseEffect: { para: 40, itibar: -25, istikrar: -20 },
              narrative: 'Aldon yönetimi, soydaşlarının yaşadığı krize rağmen Velora ile dev bir enerji anlaşması imzalayarak hazinesini doldurdu.',
            },
          ],
        },
      },
    ],
    eventCards: [
      {
        title: 'Sızdırılan İhlal Görüntüleri',
        description:
          'Uluslararası medya, Korya sınırındaki hak ihlallerine dair uydu görüntülerini ve tanık ifadelerini manşete taşıdı!',
        effect_summary:
          'Bu tur baskı veya ilhak seçenlerin İtibar kaybı 2 katına çıkar; Mahkeme, Barış Gücü veya Yardım seçenler +15 ekstra İtibar kazanır.',
        modifiers: {
          doubleRepLossChoices: ['intensify_pressure', 'economic_blockade', 'annex_border_zone'],
          bonusRepChoices: ['international_appeal', 'financial_aid', 'un_peacekeepers', 'diplomatic_shield'],
          bonusRepAmount: 15,
        },
      },
      {
        title: 'Küresel Enerji ve Ticaret Krizi',
        description:
          'Bölgedeki tedarik hatları daraldı. Nakit rezervi ve ticaret anlaşmaları her zamankinden daha kritik hale geldi.',
        effect_summary:
          'Bu tur askeri hamlelerin maliyeti (Para kaybı) 15 birim artar; ekonomik anlaşma ve tarafsızlık +15 ekstra Para getirir.',
        modifiers: {
          extraCostChoices: ['military_intervention', 'intensify_pressure', 'limited_airstrike'],
          extraCostAmount: 15,
          bonusMoneyChoices: ['secret_concession', 'stay_neutral', 'energy_deal_with_velora', 'regional_trade_union'],
          bonusMoneyAmount: 15,
        },
      },
      {
        title: 'Sınırda Mülteci Akını',
        description:
          'Baskıdan kaçan on binlerce sivil Aldon sınırına dayandı. Bölgede tansiyon zirvede.',
        effect_summary:
          'Tarafsız kalmak ekstra -15 İstikrar kaybettirir. Koruma veya insani koridor seçenler +15 İstikrar kazanır.',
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
            narrative: 'Nordya baraj kapaklarını tamamen kapatarak nehir debisini yarı yarıya düşürdü ve elektrik ihracatını zirveye çıkardı.',
          },
          {
            id: 'sell_water',
            label: 'Suyu Kota ve Ücretle Sat',
            desc: 'Su akışını ticari anlaşmaya bağla.',
            baseEffect: { para: 25, itibar: -10, istikrar: 5 },
            narrative: 'Nordya, suyu metreküp başına ücretlendiren ticari bir su tarifesi açıkladı.',
          },
          {
            id: 'share_treaty',
            label: 'Adil Su Paylaşım Anlaşması İmzala',
            desc: 'Gelirden feragat et ama bölgesel barışı ve prestiji kazan.',
            baseEffect: { para: -10, itibar: 25, istikrar: 0 },
            narrative: 'Nordya komşularıyla ortak su komisyonu kurarak baraj kapaklarını kontrollü açmayı kabul etti.',
          },
        ],
        nextRoundChoices: {
          cut_water: [
            {
              id: 'energy_monopoly',
              label: 'Komşulara Yüksek Fiyattan Elektrik Sat',
              desc: 'Kuraklık yaşayan komşulara kendi barajından ürettiğin enerjiyi sat.',
              baseEffect: { para: 40, itibar: -20, istikrar: 5 },
              narrative: 'Nordya, komşularının yaşadığı enerji ve su açığını dev bir ticari tekele dönüştürdü.',
            },
            {
              id: 'emergency_water_release',
              label: 'Tepkileri Dindirmek İçin Su Bırak',
              desc: 'Uluslararası baskı artınca baraj kapaklarını kısmen aç.',
              baseEffect: { para: -15, itibar: 20, istikrar: -5 },
              narrative: 'Artan diplomatik izolasyon karşısında Nordya baraj kapaklarını açarak tansiyonu düşürdü.',
            },
          ],
          sell_water: [
            {
              id: 'raise_water_tariffs',
              label: 'Su Tarifelerine %50 Zam Yap',
              desc: 'Mevsimsel kuraklığı gerekçe göstererek su fiyatlarını artır.',
              baseEffect: { para: 35, itibar: -20, istikrar: 5 },
              narrative: 'Nordya’nın su tarifelerine yaptığı sert zam aşağı kıyıdaş ülkelerde büyük öfke yarattı.',
            },
            {
              id: 'infrastructure_swap',
              label: 'Tarım Ürünleri Karşılığı Su Ver',
              desc: 'Komşularla takas anlaşması yaparak istikrarlı gelir kur.',
              baseEffect: { para: 20, itibar: 15, istikrar: 10 },
              narrative: 'Nordya, su akışı karşılığında komşu ülkelerin gıda ihracatından imtiyazlı pay aldı.',
            },
          ],
          share_treaty: [
            {
              id: 'green_energy_hub',
              label: 'Ortak Yeşil Enerji Ağı Kur',
              desc: 'Bölgesel işbirliğiyle uluslararası finansman çek.',
              baseEffect: { para: 30, itibar: 20, istikrar: 10 },
              narrative: 'Bölgesel su barışı uluslararası yatırımcıları bölgeye çekti ve Nordya bölgesel enerji merkezine dönüştü.',
            },
          ],
        },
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
            narrative: 'Meridya, Deltan ile el sıkışarak Nordya mallarına gümrük ambargosu başlattı.',
          },
          {
            id: 'bilateral_deal',
            label: 'Nordya ile Gizli Su Anlaşması Yap',
            desc: 'Diğer komşuyu yalnız bırakarak kendi suyunu garantiye al.',
            baseEffect: { para: -10, itibar: -20, istikrar: 15 },
            narrative: 'Meridya, Deltan’ı masada yalnız bırakarak Nordya ile ikili bir su tahsis protokolü imzaladı.',
          },
          {
            id: 'un_mediation',
            label: 'BM Arabuluculuğu Talep Et',
            desc: 'Uluslararası hukuk üzerinden baskı kur.',
            baseEffect: { para: 0, itibar: 20, istikrar: -5 },
            narrative: 'Meridya konuyu Birleşmiş Milletler Güvenlik Konseyi gündemine taşıdı.',
          },
        ],
        nextRoundChoices: {
          joint_sanction: [
            {
              id: 'total_trade_embargo',
              label: 'Hava Sahasını ve Transit Yolları Kapat',
              desc: 'Nordya’nın dünyaya açılan ticaret yollarını kes.',
              baseEffect: { para: -10, itibar: 10, istikrar: 15 },
              narrative: 'Meridya transit yolları kapatarak Nordya ekonomisini köşeye sıkıştırdı.',
            },
          ],
          bilateral_deal: [
            {
              id: 'resell_water_to_deltan',
              label: 'Fazla Suyu Deltan’a Komisyonla Aktar',
              desc: 'Krizden aracılık geliri elde et.',
              baseEffect: { para: 30, itibar: -15, istikrar: 5 },
              narrative: 'Meridya, Nordya’dan aldığı suyu komisyon ekleyerek aşağı kıyıdaş Deltan’a sattı.',
            },
          ],
          un_mediation: [
            {
              id: 'international_water_court',
              label: 'Uluslararası Su Hakları Sözleşmesini Dayat',
              desc: 'Küresel baskıyla bağlayıcı karar çıkart.',
              baseEffect: { para: 10, itibar: 25, istikrar: 10 },
              narrative: 'BM arabuluculuğu sonuç verdi ve uluslararası gözlemciler nehir debisini denetlemeye başladı.',
            },
          ],
        },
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
            narrative: 'Deltan Genelkurmayı, su akışının kesilmesini "savaş sebebi" sayacağını ilan etti.',
          },
          {
            id: 'build_desalination',
            label: 'Acil Arıtma Tesislerine Yatırım Yap',
            desc: 'Yüksek maliyetle dışa bağımlılığı azalt.',
            baseEffect: { para: -30, itibar: 10, istikrar: 15 },
            narrative: 'Deltan hükümeti kıyı şeridinde dev deniz suyu arıtma tesisleri için seferberlik başlattı.',
          },
          {
            id: 'coalition_diplomacy',
            label: 'Bölgesel İttifak ve Kamuoyu Baskısı',
            desc: 'Meridya ile birleşip uluslararası destek ara.',
            baseEffect: { para: -5, itibar: 25, istikrar: 5 },
            narrative: 'Deltan, kuraklık tehlikesini küresel bir insani kriz kampanyasına dönüştürdü.',
          },
        ],
        nextRoundChoices: {
          sabotage_threat: [
            {
              id: 'border_skirmish',
              label: 'Sınırda Sıcak Çatışma Riskini Göze Al',
              desc: 'Askeri baskıyı zirveye taşı.',
              baseEffect: { para: -20, itibar: -20, istikrar: 15 },
              narrative: 'Deltan birliklerinin sınır tatbikatı bölgede tam ölçekli savaş endişesini zirveye çıkardı.',
            },
          ],
          build_desalination: [
            {
              id: 'water_independence',
              label: 'Su Bağımsızlığını İlan Et ve İhracata Başla',
              desc: 'Kurulan tesislerle krizi fırsata çevir.',
              baseEffect: { para: 35, itibar: 20, istikrar: 20 },
              narrative: 'Deltan’ın dev arıtma tesisleri devreye girdi; ülke artık yukarı kıyıdaş baskısından kurtuldu.',
            },
          ],
          coalition_diplomacy: [
            {
              id: 'global_aid_package',
              label: 'Uluslararası Gıda ve Su Hibe Fonunu Çek',
              desc: 'Kazanılan meşruiyetle dev dış finansman sağla.',
              baseEffect: { para: 30, itibar: 20, istikrar: 15 },
              narrative: 'Dünya kamuoyunun desteğini kazanan Deltan, milyarlarca dolarlık uluslararası hibe paketini kasasına koydu.',
            },
          ],
        },
      },
    ],
    eventCards: [
      {
        title: 'Tarihi Kuraklık Dalgası',
        description:
          'Bölgede son 50 yılın en sıcak yazı yaşanıyor. Su rezervleri kritik eşiğin altına düştü!',
        effect_summary:
          'Su tutan ülkenin İtibarı -15 daha düşer; anlaşma veya arıtma seçenler +15 ekstra İtibar kazanır.',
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
          bonusMoneyChoices: ['share_treaty', 'un_mediation', 'coalition_diplomacy', 'green_energy_hub'],
          bonusMoneyAmount: 25,
        },
      },
    ],
  },
};

// Aktörün mevcut turdaki dinamik karar seçeneklerini getirir
export function getAvailableChoicesForActor(scenarioData, actor, currentRound) {
  const scenarioActor = scenarioData?.actors?.find(
    (a) => a.actor_key === actor.actor_key
  );
  if (!scenarioActor) return [];

  // 1. turda veya geçmiş kararı yoksa temel seçenekleri döndür
  const history = Array.isArray(actor.history) ? actor.history : [];
  if (currentRound === 1 || history.length === 0) {
    return scenarioActor.choices || [];
  }

  // Önceki turda seçilen karar ID'sine göre yeni dallanmış seçenekleri getir
  const lastChoiceId = history[history.length - 1]?.choice_id;
  const branchedChoices = scenarioActor.nextRoundChoices?.[lastChoiceId];

  if (branchedChoices && branchedChoices.length > 0) {
    return branchedChoices;
  }

  return scenarioActor.choices || [];
}

// Tur Sonu Karar, Etkileşim Matrisi ve Hikâye Anlatımı Hesaplama Motoru
export function calculateRoundResults(actors, decisions, scenarioData, activeCard, currentRound) {
  const decisionMap = {};
  decisions.forEach((d) => {
    decisionMap[d.actor_id] = d.choice_id;
  });

  const choiceByActorKey = {};
  actors.forEach((actor) => {
    choiceByActorKey[actor.actor_key] = decisionMap[actor.id];
  });

  const mods = activeCard?.modifiers || {};
  const headlines = [];
  const interactionStories = [];

  // Etkileşim (Oyun Teorisi Çarpışması) Hikayeleri
  if (
    choiceByActorKey['oppressor'] === 'intensify_pressure' &&
    choiceByActorKey['patron'] === 'military_intervention'
  ) {
    headlines.push('SINIRDA SOĞUK SAVAŞ! Aldon Ordusu Velora’nın Sömürü Planını Durdurdu');
    interactionStories.push(
      'Velora madenlere el koymaya çalışırken Aldon’un sınıra zırhlı birlik yığması bölgede tansiyonu zirveye taşıdı. Askeri caydırıcılık nedeniyle Velora beklediği gelirin büyük kısmını kaybetti.'
    );
  } else if (
    choiceByActorKey['weak_state'] === 'secret_concession' &&
    choiceByActorKey['oppressor'] === 'intensify_pressure'
  ) {
    headlines.push('KAPALI KAPILAR ARDINDA PAZARLIK! Korya ve Velora Anlaştı');
    interactionStories.push(
      'Korya’nın gizli taviz vermesi Velora’nın elini güçlendirdi. İki ülke arasındaki sessiz uzlaşı Velora hazinesine ekstra kazanç sağlarken uluslararası kamuoyunda şaşkınlık yarattı.'
    );
  } else if (
    choiceByActorKey['weak_state'] === 'patron_alliance' &&
    choiceByActorKey['patron'] === 'financial_aid'
  ) {
    headlines.push('KARDEŞLİK KÖPRÜSÜ! Aldon’dan Korya’ya Can Suyu Paketi');
    interactionStories.push(
      'Korya’nın yardım çağrısına Aldon’un mali ve lojistik destekle yanıt vermesi, kuşatma altındaki Korya ekonomisini ve halk moralini ayağa kaldırdı.'
    );
  } else if (
    choiceByActorKey['oppressor'] === 'intensify_pressure' &&
    choiceByActorKey['patron'] === 'stay_neutral'
  ) {
    headlines.push('YALNIZ BIRAKILAN ÜLKE! Aldon Sessiz Kaldı, Velora Kaynakları Topladı');
    interactionStories.push(
      'Aldon’un ekonomik çıkarlarını koruyarak tarafsız kalması Velora’nın önünü tamamen açtı. Korya ağır bir yalnızlık ve kaynak kaybıyla karşı karşıya kaldı.'
    );
  }

  const evaluatedActors = actors.map((actor) => {
    const availableChoices = getAvailableChoicesForActor(
      scenarioData,
      actor,
      currentRound
    );
    const chosenId = decisionMap[actor.id];
    const choiceObj = availableChoices.find((c) => c.id === chosenId);

    let deltaPara = choiceObj?.baseEffect?.para || 0;
    let deltaItibar = choiceObj?.baseEffect?.itibar || 0;
    let deltaIstikrar = choiceObj?.baseEffect?.istikrar || 0;
    const notes = [];

    const actorStory = choiceObj?.narrative || `${actor.name} stratejik hamlesini tamamladı.`;

    // 1. Etkileşim (Oyun Teorisi Matrisi) Puan Etkileri
    if (
      choiceByActorKey['oppressor'] === 'intensify_pressure' &&
      choiceByActorKey['patron'] === 'military_intervention'
    ) {
      if (actor.actor_key === 'oppressor') {
        deltaPara -= 30;
        deltaItibar -= 15;
        notes.push('Aldon askeri müdahalesi sömürü gelirini kesti (-30 Para, -15 İtibar).');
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
        notes.push('Korya’nın gizli tavizi Velora’ya ekstra gelir sağladı (+20 Para).');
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
      notes.push('Kriz Kartı Etkisi: Uluslararası tepki nedeniyle İtibar kaybı 2 katına çıktı!');
    }
    if (mods.bonusRepChoices?.includes(chosenId)) {
      deltaItibar += mods.bonusRepAmount || 0;
      notes.push(`Kriz Kartı Etkisi: +${mods.bonusRepAmount} ekstra İtibar.`);
    }
    if (mods.extraCostChoices?.includes(chosenId)) {
      deltaPara -= mods.extraCostAmount || 0;
      notes.push(`Kriz Kartı Etkisi: Kriz maliyeti nedeniyle -${mods.extraCostAmount} Para.`);
    }
    if (mods.bonusMoneyChoices?.includes(chosenId)) {
      deltaPara += mods.bonusMoneyAmount || 0;
      notes.push(`Kriz Kartı Etkisi: +${mods.bonusMoneyAmount} ekstra ekonomik kazanç.`);
    }
    if (mods.penaltyStabilityChoice === chosenId) {
      deltaIstikrar += mods.penaltyStabilityAmount || 0;
      notes.push(`Kriz Kartı Etkisi: İç kamuoyu tepkisi (${mods.penaltyStabilityAmount} İstikrar).`);
    }
    if (mods.bonusAidChoice === chosenId) {
      deltaPara += mods.bonusAidMoney || 0;
      notes.push(`Kriz Kartı Etkisi: Acil dış yardım (+${mods.bonusAidMoney} Para).`);
    }

    const newStats = {
      para: Math.max(0, (actor.stats.para || 0) + deltaPara),
      itibar: Math.max(0, Math.min(100, (actor.stats.itibar || 0) + deltaItibar)),
      istikrar: Math.max(0, Math.min(100, (actor.stats.istikrar || 0) + deltaIstikrar)),
    };

    const currentHistory = Array.isArray(actor.history) ? actor.history : [];
    const updatedHistory = [
      ...currentHistory,
      {
        round: currentRound,
        choice_id: chosenId,
        choice_label: choiceObj?.label || 'Karar',
        deltas: { para: deltaPara, itibar: deltaItibar, istikrar: deltaIstikrar },
      },
    ];

    return {
      ...actor,
      newStats,
      updatedHistory,
      deltas: { para: deltaPara, itibar: deltaItibar, istikrar: deltaIstikrar },
      actorStory,
      notes,
    };
  });

  const mainHeadline =
    headlines[0] ||
    `${currentRound}. TUR SONUÇLANDI: Diplomatik Hamleler Güç Dengesini Yeniden Şekillendirdi`;

  return {
    evaluatedActors,
    narrativeReport: {
      round: currentRound,
      headline: mainHeadline,
      interactions: interactionStories,
      actorStories: evaluatedActors.map((a) => ({
        actorName: a.name,
        playerName: a.player_name,
        choiceLabel:
          a.updatedHistory[a.updatedHistory.length - 1]?.choice_label || 'Karar Verilmedi',
        story: a.actorStory,
        deltas: a.deltas,
        notes: a.notes,
      })),
    },
  };
}
