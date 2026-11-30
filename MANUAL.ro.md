# RoTranslator — manual de utilizare

[Українська версія](MANUAL.uk.md) · [Русская версия](MANUAL.ru.md) · [English](MANUAL.en.md)

RoTranslator traduce din rusă sau ucraineană în română și înapoi. Traducerea o face Claude (Anthropic),
vorbirea o recunoaște OpenAI. Fiecare utilizator lucrează cu **propriile chei** și plătește doar pentru
ce folosește — o frază costă o fracțiune de cent.

## 1. Instalare

Adresa: **https://justajazz.github.io/ro-translator/**

- **Android (Chrome):** deschideți adresa → meniul ⋮ → **Add to Home screen** (sau **Install app**).
- **Android, link deschis dintr-o aplicație de mesagerie** (sus apare un X, în meniu scrie „Running in
  Chrome”): meniul ⋮ → **Install and create shortcut** → **Install**. Dacă această opțiune lipsește —
  **Open in Chrome browser**, apoi ca mai sus.
- **iPhone (Safari):** deschideți adresa → butonul **Share** → **Add to Home Screen**.

De acum înainte deschideți aplicația din pictograma de pe ecranul principal. Pe iPhone introduceți cheile
**în aplicația instalată** — ea își păstrează datele separat de Safari.

Fără chei puteți încerca modul demo: butonul **Спробувати демо** (Încearcă demo; traducerea nu este reală).

<p align="center"><img src="docs/screenshots/ro/welcome.png" width="270" alt="Prima pornire"><br><sub>Prima pornire</sub></p>


Aplicația pornește în ucraineană. Pentru română: ⚙ → **Мова інтерфейсу** (Limba interfeței) → **Română**.
Tot acolo este disponibilă și engleza.

## 2. Cheile

Aveți nevoie de două chei. În ambele console vă puteți conecta cu un cont Google.

**Anthropic (traducere)**
1. Deschideți https://platform.claude.com și conectați-vă.
2. **Dashboard → Add funds** — alimentați contul cu câțiva dolari.
3. **Keys → Create key**, numele `RoTranslator`, copiați cheia (începe cu `sk-ant-`).

**OpenAI (microfon)**
1. Deschideți https://platform.openai.com și conectați-vă.
2. **Settings → Billing** — alimentați contul cu câțiva dolari.
3. **API keys → Create new secret key**, numele `RoTranslator`, copiați cheia (`sk-…`).

Ghidurile pas cu pas ale serviciilor (în engleză): [Anthropic](https://platform.claude.com/docs/en/get-api-key) · [OpenAI](https://help.openai.com/en/articles/4936850-where-do-i-find-my-openai-api-key).

**Limită de cheltuieli.** Setați în ambele console o limită lunară (de exemplu, 10 $ și 5 $), ca să nu
apară cheltuieli neprevăzute.

**Introducerea în aplicație:** ⚙ → **Chei API** → lipiți cheile → **Salvează cheile**. Butoanele cu
săgeată de lângă câmpuri deschid consola potrivită. La prima salvare aplicația pornește blocarea: de
atunci ecranul cheilor se deschide doar cu Face ID, amprenta sau PIN-ul telefonului.

<p align="center"><img src="docs/screenshots/ro/keys.png" width="270" alt="Ecranul cheilor API"><br><sub>Ecranul cheilor API</sub></p>


**Ați pierdut telefonul?** Ștergeți cheile `RoTranslator` din ambele console — nu vor mai funcționa
imediat.

## 3. Cum se folosește

- **Traducere.** Scrieți sau atingeți microfonul și vorbiți. Limba este detectată automat: o frază în
  rusă sau ucraineană devine română (în blocul verde), româna se traduce în limba dumneavoastră (în blocul violet). Sub
  traducerea în română, cu gri, apare traducerea înapoi, ca să verificați sensul. Pe calculator **Enter** trimite mesajul, iar **Shift+Enter** începe un rând
  nou; pe telefon trimiteți cu butonul.
- **Citire și copiere.** Butonul difuzor citește textul românesc cu voce tare — util la magazin sau la
  medic. Butonul de copiere vă permite să lipiți traducerea în WhatsApp.

<p align="center"><img src="docs/screenshots/ro/chat.png" width="270" alt="Traducere în ambele sensuri, cu învățarea pornită"><br><sub>Traducere în ambele sensuri, cu învățarea pornită</sub></p>

- **Conversații din WhatsApp.** Copiați mai multe mesaje și lipiți-le: ora și numele se elimină, fiecare
  rând se traduce.

<p align="center"><img src="docs/screenshots/ro/whatsapp.png" width="270" alt="Mesaje lipite din WhatsApp și un răspuns"><br><sub>Mesaje lipite din WhatsApp și un răspuns</sub></p>

- **Întrebări pentru Claude.** Începeți mesajul cu `?`: „? ce vrea să spună”, „? cum să spun mai
  politicos”. Răspunsul lui Claude este marcat separat, nu poate fi confundat cu o traducere.

<p align="center"><img src="docs/screenshots/ro/chat-question.png" width="270" alt="O întrebare pentru Claude"><br><sub>O întrebare pentru Claude</sub></p>

- **Fotografii și PDF.** Butonul cameră: faceți o fotografie, alegeți o captură de ecran sau un PDF (până
  la 10 MB). Textul scurt (un panou, un ambalaj) se traduce integral; pentru un document lung primiți
  mai întâi un rezumat — ce este, ce vi se cere, termene și sume — iar traducerea completă prin butonul
  **Traducere completă**. Pe calculator puteți și lipi în câmpul de mesaj o imagine sau o captură copiată
  cu Ctrl+V ori trage o fotografie sau un PDF în fereastră. Fotografia așteaptă mai întâi deasupra
  câmpului de mesaj: adăugați o întrebare sau un comentariu dacă doriți, apoi trimiteți; crucea o elimină.

<p align="center"><img src="docs/screenshots/ro/photo-pdf.png" width="270" alt="Fotografia unui panou și o factură PDF"><br><sub>Fotografia unui panou și o factură PDF</sub></p>

- **Învățare.** Comutatorul **Aa învățare** arată cum se citește româna cu litere chirilice și accent și
  explică până la două cuvinte. Este pornit în fiecare chat, nou sau salvat; atingeți-l ca să-l opriți
  doar pentru chatul curent.

<p align="center"><img src="docs/screenshots/ro/chat-learning-off.png" width="270" alt="Același chat cu învățarea oprită"><br><sub>Același chat cu învățarea oprită</sub></p>

- **Chaturi.** Fiecare pornire începe un chat nou (dacă au trecut peste 30 de minute). Ca să păstrați o
  conversație, atingeți semnul de carte de sus și dați-i un nume („Medic”, „Ana”). Chaturile salvate
  sunt în meniul ☰, unde le puteți redenumi, copia sau șterge. Într-un chat salvat semnul de carte este verde:
  atingeți-l ca să redenumiți chatul, să faceți o copie sau să-l ștergeți.

<p align="center"><img src="docs/screenshots/ro/save-chat.png" width="220" alt="Salvarea unui chat"> <img src="docs/screenshots/ro/chats.png" width="220" alt="Chaturi salvate"> <img src="docs/screenshots/ro/chat-menu.png" width="220" alt="Meniul unui chat salvat"><br><sub>Salvarea unui chat · Chaturi salvate · Meniul unui chat salvat</sub></p>

- **Setări** (⚙): modelul (Sonnet — implicit, Haiku — mai rapid și mai ieftin, Opus — cel mai atent),
  citirea automată a traducerii, limba interfeței (English / Українська / Română). Tot acolo apar **cheltuielile aproximative** pentru
  luna aceasta și luna trecută, calculate pe telefon după numărul de tokeni Claude și durata
  înregistrărilor vocale. Soldul rămas nu poate fi aflat prin API — el și sumele exacte se văd doar în console.

<p align="center"><img src="docs/screenshots/ro/settings.png" width="270" alt="Setări și cheltuieli"><br><sub>Setări și cheltuieli</sub></p>


## 4. Fără internet

Aplicația se deschide și arată istoricul fără internet, dar nu poate traduce. Un mesaj netrimis rămâne
în câmp — trimiteți-l când revine conexiunea (butonul **Reîncearcă**).

## 5. Confidențialitate

- Textele, fotografiile și înregistrările ajung doar la Anthropic (traducere) și OpenAI (recunoașterea
  vorbirii).
- Chaturile și cheile se păstrează doar pe telefonul dumneavoastră (detalii în secțiunea 6).
- Contorul GoatCounter înregistrează doar faptul că aplicația a fost deschisă și folosită — fără texte și
  fără chei.

## 6. Unde se păstrează cheile

**Pe scurt: cheile se păstrează doar pe telefonul dumneavoastră. Nu ajung pe GitHub, iar ceilalți
vizitatori ai paginii nu le pot vedea.**

- **Ce se află pe GitHub.** Doar fișierele aplicației: cod, pictograme, manuale. Telefonul le descarcă
  de acolo o singură dată, ca pe un program de pe raft. Înapoi pe GitHub nu se trimite nimic — GitHub
  Pages nici nu poate primi sau păstra datele vizitatorilor.
- **Unde anume este cheia.** În memoria browserului de pe telefonul dumneavoastră (`localStorage`).
  Aceasta este memoria locală a unui singur dispozitiv și a unui singur browser; pe iPhone aplicația
  instalată are propria memorie, separată de Safari.
- **Ceilalți vizitatori.** Cine deschide aceeași adresă primește propria memorie goală, pe propriul
  dispozitiv. Cheia dumneavoastră nu este acolo și nu are de unde să ajungă — de aceea fiecare își
  introduce propriile chei.
- **Cod deschis.** Codul aplicației este public, dar nu conține nicio cheie — doar un câmp în care
  utilizatorul își lipește cheia.
- **Unde ajunge cheia în timpul lucrului.** Doar în cererile către `api.anthropic.com` (traducere) și
  `api.openai.com` (microfon), printr-o conexiune criptată (HTTPS). Nicăieri altundeva.

**Când ar putea fi văzută cheia, teoretic:**
1. Cineva are în mână **telefonul dumneavoastră deblocat**. Ca să nu vadă cheile, ecranul cheilor se
   deschide doar după Face ID, amprentă sau PIN-ul telefonului. Persoana ar putea totuși să traducă (pe
   banii dumneavoastră), dar nu ar putea vedea sau copia cheia.
2. **O altă pagină la aceeași adresă** `justajazz.github.io`: memoria browserului este comună pentru
   toate paginile acestei adrese. Acolo sunt găzduite doar site-urile autorului aplicației.
3. **Scripturi externe în aplicație**: biblioteca Anthropic (de pe esm.sh) și contorul GoatCounter. Este
   o practică obișnuită, dar trebuie să aveți încredere în ele.

**Cum vă protejați:** setați o limită lunară de cheltuieli pe chei — astfel, chiar și în cel mai rău caz,
paguba este limitată. Ați pierdut telefonul sau aveți îndoieli — ștergeți cheia `RoTranslator` din
consolă dintr-o singură atingere și creați una nouă.

## 7. Dacă ceva nu merge

| Mesaj | Ce faceți |
|---|---|
| Cheia Anthropic a fost respinsă | Verificați cheia Anthropic în ⚙ → Chei API |
| Soldul Anthropic este zero | Alimentați contul în consola Anthropic |
| Nu s-a putut contacta OpenAI / Cheia OpenAI a fost respinsă | Verificați cheia și soldul OpenAI |
| Nu există conexiune | Nu aveți internet — atingeți „Reîncearcă” mai târziu |
| Pe acest dispozitiv nu există o voce românească | Adăugați o voce românească în setările de sinteză vocală ale telefonului |
