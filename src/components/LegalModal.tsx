import { useEffect } from 'react';
import { X } from 'lucide-react';
import { COMPANY_INFO } from '../data/tallsoftData';

interface LegalModalProps {
  docType: 'kvkk' | 'kanun' | null;
  onClose: () => void;
}

export function LegalModal({ docType, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!docType) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [docType, onClose]);

  if (!docType) return null;

  const isKvkk = docType === 'kvkk';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0b0a19]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90dvh] overflow-y-auto bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e2e0ff]">
          <h3 id="legal-modal-title" className="font-display text-xl font-bold text-[#161433]">
            {isKvkk
              ? 'KVKK Aydınlatma Metni'
              : '5070 Sayılı Elektronik İmza Kanunu Bilgilendirmesi'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="inline-flex items-center justify-center w-10 h-10 text-slate-500 hover:text-[#161433] hover:bg-[#f0efff] rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-[1.7] text-slate-600">
          {isKvkk ? (
            <>
              <p className="font-semibold text-[#161433]">
                Kişisel Verilerin Korunmasına İlişkin Bilgilendirme;
              </p>
              <p>
                ABDURRAHMAN ŞİMŞEK olarak kişisel verilerinizin 6698 sayılı Kişisel Verilerin
                Korunması Kanunu’na (“Kanun”) uygun olarak işlenerek, muhafaza edilmesine büyük önem
                veriyoruz. Müşterilerimizi kişisel verileri toplama, işleme, aktarma amacımız ve
                yöntemlerimiz ve buna bağlı olarak sizlerin Kanun’dan kaynaklanan haklarınızla ilgili
                bilgilendirmek isteriz.
              </p>
              <p className="font-semibold text-[#161433]">
                1. Kişisel verilerin toplanmasına ilişkin yöntemler
              </p>
              <p>
                ABDURRAHMAN ŞİMŞEK olarak, veri sorumlusu sıfatıyla, mevzuattan kaynaklanan yasal
                yükümlülüklerimiz çerçevesinde; markalarımızın hizmetlerinden faydalanabilmeniz,
                onayınız halinde kampanyalarımız hakkında sizleri bilgilendirmek, öneri ve
                şikayetlerinizi kayıt altına alabilmek, sizlere daha iyi hizmet standartları
                oluşturabilmek, ABDURRAHMAN ŞİMŞEK ticari ve iş stratejilerinin belirlenmesi ve
                uygulanması gibi amaçlarla kişisel verilerinizi sözlü, internet sitesi, sosyal medya
                mecraları, mobil uygulamalar ve benzeri vasıtalarla sözlü, yazılı ya da elektronik
                yöntemlerle toplamaktayız.
              </p>
              <p className="font-semibold text-[#161433]">
                2. Kişisel verilerin işlenmesi ve işleme amaçları
              </p>
              <p>
                ABDURRAHMAN ŞİMŞEK olarak, veri sorumlusu sıfatı ile çağrı merkezlerimiz, yazılı
                iletişim kanallarımız, sosyal medya sayfalarımız, mobil iletişim kanalları, mağaza
                içi iletişim kanalları ve/veya bunlarla sınırlı olmamak üzere her türlü kanallar
                aracılığı ile; onayınız dahilinde elde ettiğimiz kişisel ve/veya özel nitelikli
                kişisel verileriniz tamamen veya kısmen elde edilebilir, kaydedilebilir, saklanabilir,
                depolanabilir, değiştirilebilir, güncellenebilir, periyodik olarak kontrol edilebilir,
                yeniden düzenlenebilir, sınıflandırılabilir, işlendikleri amaç için gerekli olan ya
                da ilgili kanunda öngörülen süre kadar muhafaza edilebilir, kanuni ya da hizmete bağlı
                fiili gereklilikler halinde ABDURRAHMAN ŞİMŞEK’nın birlikte çalıştığı özel-tüzel
                kişilerle ya da kanunen yükümlü olduğu kamu kurum ve kuruluşlarıyla ve/veya Türkiye’de
                veya yurt dışında mukim olan ilgili 3. kişi gerçek kişi/tüzel kişilerle
                paylaşılabilir/devredilebilir, kanuni ya da hizmete bağlı fiili gereklilikler halinde
                yurtdışına aktarılabilir.
              </p>
              <p>
                ABDURRAHMAN ŞİMŞEK müşterilerinin markalarımızın hizmetlerinden faydalanabilmesi,
                onayınız halinde kampanyalarımız hakkında sizleri bilgilendirmek, öneri ve
                şikayetlerinizi kayıt altına alabilmek, sizlere daha iyi hizmet standartları
                oluşturabilmek, ABDURRAHMAN ŞİMŞEK ticari ve iş stratejilerinin belirlenmesi ve
                uygulanması gibi amaçlarla ve her halükarda 6698 sayılı Kişisel Verilerin Korunması
                Kanunu ve ilgili mevzuata uygun olarak kişisel verilerinizi işleyebileceğimizi
                bilginize sunarız.
              </p>
              <p className="font-semibold text-[#161433]">3. Kişisel Verilerin Aktarılması</p>
              <p>
                ABDURRAHMAN ŞİMŞEK, söz konusu kişisel verilerinizi sadece; açık rızanıza istinaden
                veya Kanun’da belirtilen güvenlik ve gizlilik esasları çerçevesinde yeterli önlemler
                alınmak kaydıyla yurt içinde ve gerekli güvenlik önlemlerinin alınması kaydıyla yurt
                dışında, Şirket faaliyetlerinin yürütülmesi, veri sahipleri ile müşterilerimiz
                arasındaki iş ilişkisinin sağlanması ve/veya bu amaçla görüşmeler yapılması, hizmetler,
                fırsat ve olanaklar sunulması ve hizmet kalitesinin artırılması amacıyla; grup
                şirketlerimiz, iş ortaklarımız, faaliyetlerimizin gereği anlaşmalı olduğumuz ve hizmet
                sunduğumuz müşteriler, tedarikçiler, denetim şirketleri veya yasal bir zorunluluk
                gereği bu verileri talep etmeye yetkili olan kamu kurum veya kuruluşları, bunlarla
                sınırlı olmamak üzere ilgili diğer otoriteler ile paylaşabilecektir.
              </p>
              <p className="font-semibold text-[#161433]">
                4. Kişisel Veri Sahibinin KVK Kanunu’nun (“Kanun”) 11. maddesinde Sayılan Hakları
              </p>
              <p>ABDURRAHMAN ŞİMŞEK ilgili kişilerin aşağıdaki taleplerine karşılık verecektir:</p>
              <ul className="space-y-1.5 pl-1">
                <li>
                  a) ABDURRAHMAN ŞİMŞEK’nın kendilerine ilişkin kişisel verileri işleyip işlemediğini
                  ve hangi kişisel verileri işlediğini öğrenme,
                </li>
                <li>b) İşleme faaliyetinin amaçlarına ilişkin bilgi alma,</li>
                <li>
                  c) ABDURRAHMAN ŞİMŞEK’nın yurt içinde veya yurt dışında kişisel verileri aktardığı
                  üçüncü kişileri bilme,
                </li>
                <li>
                  d) Kişisel verilerin eksik veya yanlış işlenmiş olması hâlinde bunların
                  düzeltilmesini isteme,
                </li>
                <li>
                  e) Kanun’a uygun olarak kişisel verilerin silinmesini veya yok edilmesini isteme,
                </li>
                <li>
                  f) Kişisel verilerin düzeltilmesi, silinmesi ya da yok edilmesi talebi halinde;
                  yapılan işlemlerin, kişisel verilerin aktarıldığı üçüncü kişilere bildirilmesini
                  isteme,
                </li>
                <li>
                  g) İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi
                  suretiyle kişinin kendisi aleyhine bir sonucun ortaya çıkmasına itiraz etme ve
                </li>
                <li>h) Kişisel verilerinin birer kopyasını alma.</li>
              </ul>
              <p className="font-semibold text-[#161433]">
                Görüş ve sorularınızla ilgili bizimle iletişime geçebilirsiniz.
              </p>
              <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 space-y-1 text-xs sm:text-sm">
                <p>Ünvanı : ABDURRAHMAN ŞİMŞEK</p>
                <p>Telefonu: +905327391237</p>
                <p>Mersis No:</p>
                <p>Vergi Dairesi: Selçuk</p>
                <p>Vergi Numarası: 37756832708</p>
                <p>Adresi: KEÇECİLER CADDESİ HACI HASAN MAHALLESİ NO:50/C KARATAY / KONYA</p>
                <p>
                  Şube Adresi: NİŞANTAŞI MAHALLESİ HULUSİ BAYBAL CADDESİ HAZIM ULUŞAHIN İŞ MERKEZİ A
                  BLOK No:3/E SELÇUKLU KONYA
                </p>
                <p>
                  Mail:{' '}
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="text-[#564fcc] font-medium hover:underline"
                  >
                    destek@tallsoft.com.tr
                  </a>
                </p>
              </div>
              <p className="font-semibold text-[#161433]">Gizlilik ve Güvenlik</p>
              <p>
                ABDURRAHMAN ŞİMŞEK Online Shop, müşterilerine daha iyi hizmet verebilmek amacıyla bazı
                kişisel bilgilerinizi (isim, yaş, ilgi alanlarınız, e-posta vb.) sizlerden talep
                etmektedir. ABDURRAHMAN ŞİMŞEK Online Shop sunucularında toplanan bu bilgiler,
                dönemsel kampanya çalışmaları, müşteri profillerine yönelik özel promosyon
                faaliyetlerinin kurgulanması ve istenmeyen e-postaların iletilmemesine yönelik müşteri
                “sınıflandırma” çalışmalarında sadece ABDURRAHMAN ŞİMŞEK Online Shop bünyesinde
                kullanılmaktadır. ABDURRAHMAN ŞİMŞEK Online Shop, üyelik formlarından topladığı
                bilgileri söz konusu üyenin haberi ya da aksi bir talimatı olmaksızın, üçüncü
                şahıslarla kesinlikle paylaşmamakta, faaliyet dışı hiçbir nedenle ticari amaçla
                kullanmamakta ve de satmamaktadır.
              </p>
              <p>
                Müşteri bilgileri, ancak resmi makamlarca bu bilgilerin talep edilmesi halinde ve
                yürürlükteki emredici mevzuat hükümleri gereğince resmi makamlara açıklama yapmak
                zorunda olduğu durumlarda resmi makamlara açıklanabilecektir.
              </p>
              <p>
                Müşterinin sisteme girdiği tüm bilgilere sadece müşteri ulaşabilmekte ve bu bilgileri
                sadece müşteri değiştirebilmektedir. Bir başkasının bu bilgilere ulaşması ve bunları
                değiştirmesi mümkün değildir. Ödeme sayfasında istenen kredi kartı bilgileriniz,
                siteden alışveriş yapan siz değerli müşterilerimizin güvenliğini en üst seviyede
                tutmak amacıyla hiçbir şekilde ABDURRAHMAN ŞİMŞEK Online Shop veya ona hizmet veren
                şirketlerin sunucularında tutulmamaktadır. Bu şekilde ödemeye yönelik tüm işlemlerin
                ABDURRAHMAN ŞİMŞEK Online Shop arayüzü üzerinden banka ve bilgisayarınız arasında
                gerçekleşmesi sağlanmaktadır.
              </p>
              <p className="font-semibold text-[#161433]">Çerez Kullanımı</p>
              <p>
                Çerezler, sitemizi ziyaret ettiğinizde bilgisayarınız ya da mobil cihazınıza (akıllı
                telefon veya tablet gibi) kaydedilen küçük metin dosyaları ya da bilgilerdir.
              </p>
              <p>
                Çerezleri, Sitelerimizin daha kolay kullanılması ve sizin ilgi ve ihtiyaçlarınıza göre
                ayarlanması için kullanıyoruz. İnternet siteleri bu çerez dosyaları okuyup
                yazabiliyorlar ve bu sayede tanınmanız ve size daha uygun bir internet sitesi
                sunulması amacıyla sizinle ilgili önemli bilgilerin hatırlanması sağlanıyor (tercih
                ayarlarınızın hatırlanması gibi).
              </p>
              <p>
                Çerezler ayrıca, Sitelerimiz üzerinde gelecekteki hareketlerinizin hızlanmasına da
                yardımcı olur. Bunlara ek olarak, ziyaretçilerin Sitelerimizi nasıl kullandığını
                anlamak ve Sitelerimizin tasarımını ve kullanışlılığını geliştirmek amacıyla çerezleri
                Sitelerimizin kullanımı hakkında istatistiksel bilgiler toplamak için de
                kullanabiliriz.
              </p>
              <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 space-y-1 text-xs sm:text-sm">
                <p className="font-semibold text-[#161433]">ABDURRAHMAN ŞİMŞEK</p>
                <p>Adresi: KEÇECİLER CADDESİ HACI HASAN MAHALLESİ NO:50/C KARATAY / KONYA</p>
                <p>Telefonu: +905327391237</p>
                <p>
                  Şube Adresi: NİŞANTAŞI MAHALLESİ HULUSİ BAYBAL CADDESİ HAZIM ULUŞAHIN İŞ MERKEZİ A
                  BLOK No:3/E SELÇUKLU KONYA
                </p>
              </div>
            </>
          ) : (
            <>
              <p>
                5070 sayılı Elektronik İmza Kanunu’nun 5. maddesi gereğince güvenli elektronik
                imza, elle atılan (ıslak) imza ile aynı hukuki sonucu doğurur.
              </p>
              <p>
                TALLSOFT, Bilgi Teknolojileri ve İletişim Kurumu (BTK) tarafından yetkilendirilmiş
                Elektronik Sertifika Hizmet Sağlayıcısı (ESHS) Arkİmza’nın yetkili satış ve destek
                noktasıdır. Tüm nitelikli elektronik sertifikalar yalnızca kimlik doğrulaması
                tamamlanan gerçek kişiler adına düzenlenir.
              </p>
              <p>
                Kanunların resmi şekle veya özel bir merasime tabi tuttuğu hukuki işlemler ile
                banka teminat mektupları ve kefalet sözleşmeleri dışındaki tüm resmi, ticari ve
                kamusal işlemlerde güvenle kullanılabilir.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-[#e2e0ff] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] text-sm font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors"
          >
            Anladım
          </button>
        </div>
      </div>
    </div>
  );
}
